package dk.sharedrive.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.ViewGroup;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.Toast;

public final class MainActivity extends Activity {
    private WebView webView;
    private Uri server;
    private ValueCallback<Uri[]> fileSelection;
    private static final int PICK_FILES = 101;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        showServerEntry();
    }

    private void showServerEntry() {
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        int padding = (int) (24 * getResources().getDisplayMetrics().density);
        layout.setPadding(padding, padding, padding, padding);
        EditText address = new EditText(this);
        address.setHint("https://din-sharedrive-server.dk");
        address.setSingleLine(true);
        address.setText(getPreferences(MODE_PRIVATE).getString("server", ""));
        Button connect = new Button(this);
        connect.setText("Åbn Sharedrive");
        connect.setOnClickListener(v -> {
            Uri candidate = Uri.parse(address.getText().toString().trim());
            if (!"https".equalsIgnoreCase(candidate.getScheme()) || candidate.getHost() == null || candidate.getUserInfo() != null || candidate.getPort() > 65535) {
                Toast.makeText(this, "Angiv en gyldig HTTPS-adresse", Toast.LENGTH_LONG).show();
                return;
            }
            server = candidate;
            getPreferences(MODE_PRIVATE).edit().putString("server", candidate.toString()).apply();
            openServer();
        });
        layout.addView(address);
        layout.addView(connect);
        setContentView(layout);
    }

    private boolean sameOrigin(Uri uri) {
        int a = uri.getPort() == -1 ? 443 : uri.getPort();
        int b = server.getPort() == -1 ? 443 : server.getPort();
        return "https".equalsIgnoreCase(uri.getScheme()) && server.getHost().equalsIgnoreCase(uri.getHost()) && a == b;
    }

    private void openServer() {
        webView = new WebView(this);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setAllowFileAccess(false);
        webView.getSettings().setAllowContentAccess(false);
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileSelection != null) fileSelection.onReceiveValue(null);
                fileSelection = callback;
                try {
                    startActivityForResult(params.createIntent(), PICK_FILES);
                    return true;
                } catch (android.content.ActivityNotFoundException error) {
                    fileSelection = null;
                    callback.onReceiveValue(null);
                    Toast.makeText(MainActivity.this, "Ingen filvælger er tilgængelig", Toast.LENGTH_LONG).show();
                    return false;
                }
            }
        });
        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (sameOrigin(uri)) return false;
                if (request.isForMainFrame() && ("https".equalsIgnoreCase(uri.getScheme()) || "http".equalsIgnoreCase(uri.getScheme()))) {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                }
                return true;
            }
        });
        setContentView(webView, new ViewGroup.LayoutParams(-1, -1));
        webView.loadUrl(server.toString());
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == PICK_FILES && fileSelection != null) {
            fileSelection.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data));
            fileSelection = null;
        }
    }

    @Override protected void onDestroy() {
        if (fileSelection != null) {
            fileSelection.onReceiveValue(null);
            fileSelection = null;
        }
        if (webView != null) webView.destroy();
        super.onDestroy();
    }

    @Override public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else if (webView != null) { webView.destroy(); webView = null; showServerEntry(); }
        else super.onBackPressed();
    }
}
