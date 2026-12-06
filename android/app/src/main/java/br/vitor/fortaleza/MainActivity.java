package br.vitor.fortaleza;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Pattern;

import org.json.JSONArray;
import org.json.JSONObject;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.RenderProcessGoneDetail;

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
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);

        final WebViewAssetLoader arquivos = new WebViewAssetLoader.Builder()
                .addPathHandler("/pacote/", new WebViewAssetLoader.InternalStoragePathHandler(this, pastaPacote()))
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
        web.addJavascriptInterface(new Pacote(), "AppPacote");

        web.setWebViewClient(new WebViewClientCompat() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                return arquivos.shouldInterceptRequest(req.getUrl());
            }

            // se a página estourar a memória, reabre o jogo em vez de fechar o app
            // (o jogo percebe e abre em modo seguro, sem os pacotes extras)
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                try { if (web != null) { ((android.view.ViewGroup) web.getParent()).removeView(web); web.destroy(); web = null; } } catch (Exception e) { }
                recreate();
                return true;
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
        if (salvo == null || web.restoreState(salvo) == null) web.loadUrl(INICIO);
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
        if (web == null) return;
        web.evaluateJavascript("(function(){var o={key:'Escape',code:'Escape',keyCode:27,which:27,bubbles:true};"
                + "window.dispatchEvent(new KeyboardEvent('keydown',o));"
                + "setTimeout(function(){window.dispatchEvent(new KeyboardEvent('keyup',o));},60);})()", null);
    }

    @Override
    protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); if (web != null) web.saveState(b); }

    @Override
    protected void onPause() {
        super.onPause();
        // minimizou: o jogo pausa e cala o som antes de congelar
        if (web != null) { web.evaluateJavascript("window.aoMinimizar&&aoMinimizar(true)", null); web.onPause(); web.pauseTimers(); }
    }

    @Override
    protected void onResume() {
        super.onResume(); if (web != null) { web.resumeTimers(); web.onResume(); web.evaluateJavascript("window.aoMinimizar&&aoMinimizar(false)", null); } telaCheia();
        // voltou da tela "permitir instalar apps desta fonte": continua a atualização
        if (apkPendente != null && (Build.VERSION.SDK_INT < 26 || getPackageManager().canRequestPackageInstalls())) { File f = apkPendente; apkPendente = null; instala(f); }
    }

    private File apkPendente;

    private void instala(final File apk) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
                        apkPendente = apk;
                        startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())));
                        return;
                    }
                    Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".arquivos", apk);
                    Intent i = new Intent(Intent.ACTION_VIEW);
                    i.setDataAndType(u, "application/vnd.android.package-archive");
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Exception e) {
                    try { avisaJogo("ATUALIZA", new JSONObject().put("nome", "atualizacao.apk").put("fase", "erro").put("msg", String.valueOf(e.getMessage()))); } catch (Exception ignorar) { }
                }
            }
        });
    }

    @Override
    protected void onDestroy() { if (web != null) web.destroy(); super.onDestroy(); }

    /** Chamado pelo jogo: AppAndroid.orientacao("retrato") ou ("paisagem") e AppAndroid.sair(). */
    private class Ponte {
        @JavascriptInterface
        public void sair() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() { finishAndRemoveTask(); }
            });
        }

        @JavascriptInterface
        public void orientacao(final String modo) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    // o jogo é sempre deitado (o pedido de "retrato" é ignorado)
                    setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
                }
            });
        }
    }

    /* ------------------------------------------------------------------
       PACOTES EXTRAS: arquivos grandes baixados da página de Releases do
       GitHub e guardados no celular (pasta interna do app). O jogo lê em
       https://appassets.androidplatform.net/pacote/<nome>
       ------------------------------------------------------------------ */
    private static final Pattern NOME_OK = Pattern.compile("[a-z0-9_]{1,80}\\.(glb|jpg|png|mp3)");
    private final ExecutorService fila = Executors.newSingleThreadExecutor();
    private volatile boolean cancelar = false;

    private File pastaPacote() {
        File d = new File(getFilesDir(), "pacote");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    private void avisaJogo(final JSONObject ev) { avisaJogo("PACOTE", ev); }

    private void avisaJogo(final String alvo, final JSONObject ev) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (web != null) web.evaluateJavascript("window." + alvo + "&&window." + alvo + ".evento(" + ev.toString() + ")", null);
            }
        });
    }

    private void baixa(String endereco, String nome) { baixaPara(endereco, nome, pastaPacote(), "PACOTE"); }

    /** Baixa um arquivo para a pasta indicada, avisando o jogo (window[alvo].evento). Devolve o arquivo ou null. */
    private File baixaPara(String endereco, String nome, File pasta, String alvo) {
        File dest = new File(pasta, nome), tmp = new File(pasta, nome + ".tmp");
        HttpURLConnection c = null;
        try {
            URL u = new URL(endereco);
            for (int i = 0; i < 6; i++) { // segue os redirecionamentos do GitHub
                c = (HttpURLConnection) u.openConnection();
                c.setInstanceFollowRedirects(false);
                c.setConnectTimeout(20000);
                c.setReadTimeout(30000);
                c.setRequestProperty("User-Agent", "CaminhoDaFortaleza");
                int r = c.getResponseCode();
                if (r >= 300 && r < 400) {
                    u = new URL(u, c.getHeaderField("Location"));
                    if (!"https".equals(u.getProtocol())) throw new Exception("endereço inseguro");
                    c.disconnect();
                    continue;
                }
                if (r != 200) throw new Exception("HTTP " + r);
                break;
            }
            long total = c.getContentLengthLong(), feito = 0, ultimo = 0;
            if (total > 0 && pastaPacote().getUsableSpace() < total + 50L * 1024 * 1024) throw new Exception("sem espaço no celular");
            try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(tmp)) {
                byte[] buf = new byte[256 * 1024];
                int n;
                while ((n = in.read(buf)) > 0) {
                    if (cancelar) throw new Exception("cancelado");
                    out.write(buf, 0, n);
                    feito += n;
                    long agora = System.currentTimeMillis();
                    if (agora - ultimo > 250) {
                        ultimo = agora;
                        avisaJogo(alvo, new JSONObject().put("nome", nome).put("fase", "progresso").put("feito", feito).put("total", total));
                    }
                }
            }
            if (dest.exists()) dest.delete();
            if (!tmp.renameTo(dest)) throw new Exception("não deu para salvar");
            avisaJogo(alvo, new JSONObject().put("nome", nome).put("fase", "ok").put("bytes", dest.length()));
            return dest;
        } catch (Exception e) {
            tmp.delete();
            try {
                avisaJogo(alvo, new JSONObject().put("nome", nome).put("fase", "erro").put("msg", String.valueOf(e.getMessage())));
            } catch (Exception ignorar) { }
        } finally {
            if (c != null) c.disconnect();
        }
        return null;
    }

    private class Pacote {
        @JavascriptInterface
        public String lista() {
            JSONArray a = new JSONArray();
            File[] fs = pastaPacote().listFiles();
            if (fs != null) for (File f : fs) {
                if (!NOME_OK.matcher(f.getName()).matches()) continue;
                try { a.put(new JSONObject().put("nome", f.getName()).put("bytes", f.length())); } catch (Exception ignorar) { }
            }
            return a.toString();
        }

        @JavascriptInterface
        public long livre() { return pastaPacote().getUsableSpace(); }

        @JavascriptInterface
        public boolean baixar(final String endereco, final String nome) {
            if (endereco == null || !endereco.startsWith("https://") || nome == null || !NOME_OK.matcher(nome).matches()) return false;
            cancelar = false;
            fila.execute(new Runnable() {
                @Override
                public void run() { if (!cancelar) baixa(endereco, nome); else avisaJogoCancelado(nome); }
            });
            return true;
        }

        @JavascriptInterface
        public void cancelar() { cancelar = true; }

        /** Número da montagem instalada (o mesmo do vN da página de Releases). */
        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public int versao() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { return 0; }
        }

        /** Baixa o APK novo do GitHub e abre o instalador do Android. */
        @JavascriptInterface
        public boolean atualizar(final String endereco) {
            if (endereco == null || !endereco.startsWith("https://github.com/")) return false;
            cancelar = false;
            fila.execute(new Runnable() {
                @Override
                public void run() {
                    File pasta = new File(getCacheDir(), "atualizacao");
                    if (!pasta.exists()) pasta.mkdirs();
                    File apk = baixaPara(endereco, "atualizacao.apk", pasta, "ATUALIZA");
                    if (apk != null) instala(apk);
                }
            });
            return true;
        }

        @JavascriptInterface
        public boolean apagar(String nome) {
            if (nome == null || !NOME_OK.matcher(nome).matches()) return false;
            return new File(pastaPacote(), nome).delete();
        }
    }

    private void avisaJogoCancelado(String nome) {
        try { avisaJogo("PACOTE", new JSONObject().put("nome", nome).put("fase", "erro").put("msg", "cancelado")); } catch (Exception ignorar) { }
    }
}
