package com.flowschema.app;

import android.content.Intent;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "SchemaNativeBridge")
public class SchemaNativeBridge extends Plugin {
    @PluginMethod
    public void exportSchemaDdl(PluginCall call) {
        String ddl = call.getString("ddl", "");
        String filename = call.getString("filename", "schema_export.sql");
        Intent sendIntent = new Intent(Intent.ACTION_SEND);
        sendIntent.setType("text/plain");
        sendIntent.putExtra(Intent.EXTRA_TEXT, ddl);
        sendIntent.putExtra(Intent.EXTRA_TITLE, filename);
        getActivity().startActivity(Intent.createChooser(sendIntent, "Export schema"));
        call.resolve();
    }
}