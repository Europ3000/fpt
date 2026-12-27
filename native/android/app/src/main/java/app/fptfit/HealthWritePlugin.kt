package app.fptfit

import androidx.activity.result.ActivityResult
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.metadata.Metadata
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import java.time.Instant
import java.time.ZoneId
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch

/**
 * Puts a strength training in Health Connect (src/js/health.js). The health plugin can only save single samples, not a
 * workout. Only the start, the end and the title "FPT" go in: no exercises, sets or weights.
 */
@CapacitorPlugin(name = "FptHealth")
class HealthWritePlugin : Plugin() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private val permission = HealthPermission.getWritePermission(ExerciseSessionRecord::class)

    override fun handleOnDestroy() {
        super.handleOnDestroy()
        scope.cancel()
    }

    /** { granted }: asks for the permission to write workouts when FPT does not have it yet. */
    @PluginMethod
    fun access(call: PluginCall) = run(call) { client ->
        if (permission in client.permissionController.getGrantedPermissions()) answer(call, true)
        else {
            val intent = PermissionController.createRequestPermissionResultContract().createIntent(context, setOf(permission))
            startActivityForResult(call, intent, "accessResult")
        }
    }

    @ActivityCallback
    private fun accessResult(call: PluginCall?, @Suppress("UNUSED_PARAMETER") result: ActivityResult) {
        if (call == null) return
        run(call) { client -> answer(call, permission in client.permissionController.getGrantedPermissions()) }
    }

    /** { id, start, end }: the same id again replaces the training instead of adding a second one. */
    @PluginMethod
    fun write(call: PluginCall) = run(call) { client ->
        val id = requireNotNull(call.getString("id"))
        val start = Instant.parse(call.getString("start"))
        val end = Instant.parse(call.getString("end"))
        val zone = ZoneId.systemDefault().rules
        client.insertRecords(listOf(ExerciseSessionRecord(
            startTime = start,
            startZoneOffset = zone.getOffset(start),
            endTime = end,
            endZoneOffset = zone.getOffset(end),
            metadata = Metadata.manualEntry(clientRecordId = id, clientRecordVersion = System.currentTimeMillis()),
            exerciseType = ExerciseSessionRecord.EXERCISE_TYPE_STRENGTH_TRAINING,
            title = "FPT",
        )))
        call.resolve()
    }

    private fun answer(call: PluginCall, granted: Boolean) = call.resolve(JSObject().put("granted", granted))

    private fun run(call: PluginCall, task: suspend (HealthConnectClient) -> Unit) {
        scope.launch {
            try {
                if (HealthConnectClient.getSdkStatus(context) != HealthConnectClient.SDK_AVAILABLE) call.reject("unavailable")
                else task(HealthConnectClient.getOrCreate(context))
            } catch (e: Exception) {
                call.reject(e.message ?: "failed", null, e)
            }
        }
    }
}
