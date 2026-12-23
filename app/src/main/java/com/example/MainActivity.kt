package com.example

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color as ComposeColor
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView

private const val GAME_ASSET_URL = "file:///android_asset/game/index.html"
private const val DEEP_BG_HEX = 0xFF19133F.toInt()

class MainActivity : ComponentActivity() {

  private var webView: WebView? = null

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    enableEdgeToEdge(
      statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
      navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT)
    )

    onBackPressedDispatcher.addCallback(
      this,
      object : OnBackPressedCallback(true) {
        override fun handleOnBackPressed() {
          val wv = webView
          if (wv == null) {
            finish()
            return
          }
          wv.evaluateJavascript(
            "(function(){ return window.onAndroidBackPressed ? window.onAndroidBackPressed() : false; })();"
          ) { result ->
            if (result != "true") {
              isEnabled = false
              onBackPressedDispatcher.onBackPressed()
              isEnabled = true
            }
          }
        }
      }
    )

    setContent {
      val context = LocalContext.current
      val insets = WindowInsets.safeDrawing.asPaddingValues()
      val topInsetDp = insets.calculateTopPadding().value
      val bottomInsetDp = insets.calculateBottomPadding().value

      val gameWebView = remember {
        createConfiguredWebView(context, topInsetDp, bottomInsetDp).also {
          webView = it
        }
      }

      LaunchedEffect(topInsetDp, bottomInsetDp) {
        gameWebView.evaluateJavascript(
          "if(window.applySafeAreaInsets){window.applySafeAreaInsets($topInsetDp,$bottomInsetDp);}",
          null
        )
      }

      Box(
        modifier = Modifier
          .fillMaxSize()
          .background(ComposeColor(DEEP_BG_HEX))
      ) {
        AndroidView(
          factory = { gameWebView },
          modifier = Modifier.fillMaxSize()
        )
      }
    }
  }

  @SuppressLint("SetJavaScriptEnabled")
  private fun createConfiguredWebView(
    context: Context,
    initialTopDp: Float,
    initialBottomDp: Float
  ): WebView {
    return WebView(context).apply {
      setBackgroundColor(DEEP_BG_HEX)
      isVerticalScrollBarEnabled = false
      isHorizontalScrollBarEnabled = false
      overScrollMode = View.OVER_SCROLL_NEVER
      isHapticFeedbackEnabled = true

      settings.apply {
        javaScriptEnabled = true
        domStorageEnabled = true
        databaseEnabled = true
        allowFileAccess = true
        allowContentAccess = false
        mediaPlaybackRequiresUserGesture = false
        cacheMode = WebSettings.LOAD_DEFAULT
        setSupportZoom(false)
        builtInZoomControls = false
        displayZoomControls = false
        useWideViewPort = true
        loadWithOverviewMode = true
        textZoom = 100
      }

      addJavascriptInterface(NativeGameBridge(this@MainActivity), "AndroidBridge")

      webChromeClient = WebChromeClient()
      webViewClient = object : WebViewClient() {
        override fun shouldOverrideUrlLoading(
          view: WebView?,
          request: WebResourceRequest?
        ): Boolean {
          val url = request?.url?.toString().orEmpty()
          // Keep navigation strictly offline within bundled game assets
          return !url.startsWith("file:///android_asset/")
        }

        override fun onPageFinished(view: WebView?, url: String?) {
          super.onPageFinished(view, url)
          view?.evaluateJavascript(
            "if(window.applySafeAreaInsets){window.applySafeAreaInsets($initialTopDp,$initialBottomDp);}",
            null
          )
        }
      }

      loadUrl(GAME_ASSET_URL)
    }
  }

  override fun onPause() {
    super.onPause()
    webView?.evaluateJavascript("if(window.onAndroidPause){window.onAndroidPause();}", null)
    webView?.onPause()
  }

  override fun onResume() {
    super.onResume()
    webView?.onResume()
    webView?.evaluateJavascript("if(window.onAndroidResume){window.onAndroidResume();}", null)
  }

  override fun onDestroy() {
    webView?.apply {
      stopLoading()
      removeJavascriptInterface("AndroidBridge")
      destroy()
    }
    webView = null
    super.onDestroy()
  }

  private class NativeGameBridge(private val activity: ComponentActivity) {

    @JavascriptInterface
    fun vibrate(durationMs: Long) {
      val clamped = durationMs.coerceIn(10L, 160L)
      try {
        val vibrator: Vibrator? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
          val mgr = activity.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
          mgr?.defaultVibrator
        } else {
          @Suppress("DEPRECATION")
          activity.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
        }
        if (vibrator?.hasVibrator() == true) {
          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            vibrator.vibrate(VibrationEffect.createOneShot(clamped, VibrationEffect.DEFAULT_AMPLITUDE))
          } else {
            @Suppress("DEPRECATION")
            vibrator.vibrate(clamped)
          }
        }
      } catch (_: Exception) {
        // Ignore unavailable vibrator hardware gracefully
      }
    }

    @JavascriptInterface
    fun shareText(text: String) {
      if (text.isBlank()) return
      activity.runOnUiThread {
        try {
          val intent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_SUBJECT, "This Game Hates You")
            putExtra(Intent.EXTRA_TEXT, text)
          }
          activity.startActivity(Intent.createChooser(intent, "Share result"))
        } catch (_: Exception) {
          // Ignore missing share target
        }
      }
    }
  }
}
