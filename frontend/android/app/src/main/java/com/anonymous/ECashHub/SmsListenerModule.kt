package com.anonymous.ECashHub

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.provider.Telephony
import android.os.Build

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule

/**
 * SmsListenerModule
 *
 * A React Native legacy native module that dynamically registers an Android
 * BroadcastReceiver for incoming SMS messages. When an SMS is received, it
 * emits an 'onSMSReceived' event to the JS layer via DeviceEventEmitter.
 *
 * The receiver is registered when JS adds the first listener and unregistered
 * when the last listener is removed, matching the React Native lifecycle.
 */
class SmsListenerModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private var listenerCount = 0

    private val smsReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != Telephony.Sms.Intents.SMS_RECEIVED_ACTION) return

            val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent) ?: return

            // Concatenate all parts of a potentially multi-part SMS
            val sender = messages.firstOrNull()?.originatingAddress ?: return
            val fullBody = messages.joinToString(separator = "") { it.messageBody ?: "" }
            val timestamp = messages.firstOrNull()?.timestampMillis ?: System.currentTimeMillis()

            val params = Arguments.createMap().apply {
                putString("sender", sender)
                putString("message", fullBody)
                putDouble("timestamp", timestamp.toDouble())
            }

            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit("onSMSReceived", params)
        }
    }

    override fun getName(): String = "SmsListener"

    /**
     * Called by React Native when the first JS listener subscribes.
     * Registers the BroadcastReceiver to start intercepting SMS intents.
     */
    @ReactMethod
    fun addListener(eventName: String) {
        if (listenerCount == 0) {
            val filter = IntentFilter(Telephony.Sms.Intents.SMS_RECEIVED_ACTION).apply {
                priority = IntentFilter.SYSTEM_HIGH_PRIORITY
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                reactContext.registerReceiver(smsReceiver, filter, Context.RECEIVER_EXPORTED)
            } else {
                reactContext.registerReceiver(smsReceiver, filter)
            }
        }
        listenerCount++
    }

    /**
     * Called by React Native when a JS listener unsubscribes.
     * Unregisters the BroadcastReceiver when no more listeners remain.
     */
    @ReactMethod
    fun removeListeners(count: Int) {
        listenerCount -= count
        if (listenerCount <= 0) {
            listenerCount = 0
            try {
                reactContext.unregisterReceiver(smsReceiver)
            } catch (e: IllegalArgumentException) {
                // Receiver was not registered — safe to ignore
            }
        }
    }
}
