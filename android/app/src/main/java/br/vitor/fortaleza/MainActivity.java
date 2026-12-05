package br.vitor.fortaleza;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;

import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;

/**
 * Caminho da Fortaleza: o jogo (pasta jogo/ do repositório) roda dentro de um WebView.
 * Os arquivos são servidos em https://appassets.androidplatform.net/ para que o jogo
 * consiga ler modelos .glb, texturas e música como se estivesse num site.
 */
public class MainActivity extends Activity {
    private static final String INICIO = "https://appassets.androidplatform.net/index.html";
    private static final int ESCOLHER_ARQUIVOS = 41;

    private WebView web;
    private ValueCallback<Uri[]> escolha;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle salvo) {
        super.onCreate(salvo);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        final WebViewAssetLoader arquivos = new WebViewAssetLoader.Builder()
                .addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web = new WebView(this);
        web.setBackgroundColor(0xFF07090A);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        WebView.setWebContentsDebuggingEnabled(true);

        // a tela inicial pede o celular em pé; o jogo pede deitado
        web.addJavascriptInterface(new Ponte(), "AppAndroid");

        web.setWebViewClient(new WebViewClientCompat() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                return arquivos.shouldInterceptRequest(req.getUrl());
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            // botão "Importar arquivos" do jogo: abre o seletor de arquivos do Android
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (escolha != null) escolha.onReceiveValue(null);
                escolha = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try {
                    startActivityForResult(Intent.createChooser(i, "Escolha os arquivos .glb"), ESCOLHER_ARQUIVOS);
                } catch (Exception e) {
                    escolha = null;
                    return false;
                }
                return true;
            }
        });

        setContentView(web);
        telaCheia();
        if (salvo != null) web.restoreState(salvo);
        else web.loadUrl(INICIO);
    }

    @Override
    protected void onActivityResult(int pedido, int resultado, Intent dados) {
        super.onActivityResult(pedido, resultado, dados);
        if (pedido != ESCOLHER_ARQUIVOS || escolha == null) return;
        Uri[] lista = null;
        if (resultado == RESULT_OK && dados != null) {
            ClipData clip = dados.getClipData();
            if (clip != null) {
                lista = new Uri[clip.getItemCount()];
                for (int k = 0; k < clip.getItemCount(); k++) lista[k] = clip.getItemAt(k).getUri();
            } else if (dados.getData() != null) {
                lista = new Uri[]{dados.getData()};
            }
        }
        escolha.onReceiveValue(lista);
        escolha = null;
    }

    private void telaCheia() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean foco) {
        super.onWindowFocusChanged(foco);
        if (foco) telaCheia();
    }

    // botão voltar do Android = tecla Esc do jogo (abre/fecha o menu)
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(function(){var o={key:'Escape',code:'Escape',keyCode:27,which:27,bubbles:true};"
                + "window.dispatchEvent(new KeyboardEvent('keydown',o));"
                + "setTimeout(function(){window.dispatchEvent(new KeyboardEvent('keyup',o));},60);})()", null);
    }

    @Override
    protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }

    @Override
    protected void onPause() { super.onPause(); web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); telaCheia(); }

    @Override
    protected void onDestroy() { if (web != null) web.destroy(); super.onDestroy(); }

    /** Chamado pelo jogo: AppAndroid.orientacao("retrato") ou ("paisagem"). */
    private class Ponte {
        @JavascriptInterface
        public void orientacao(final String modo) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    setRequestedOrientation("retrato".equals(modo)
                            ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT
                            : ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
                }
            });
        }
    }
}
