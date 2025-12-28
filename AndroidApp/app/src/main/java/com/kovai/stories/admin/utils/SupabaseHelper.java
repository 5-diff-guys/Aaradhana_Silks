package com.kovai.stories.admin.utils;

import android.content.Context;
import android.net.Uri;
import android.util.Log;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;

import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

public class SupabaseHelper {
    private static final String TAG = "SupabaseHelper";
    private static final String SUPABASE_URL = "https://dtborzpwbucajcjvjmml.supabase.co";
    private static final String SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR0Ym9yenB3YnVjYWpjanZqbW1sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1MjExNzksImV4cCI6MjA3MjA5NzE3OX0.MI1LmvWeuojkGEAtIl4atJQoLIgWu34ho-TNmPVUHio";
    private static final String BUCKET_NAME = "Images";

    public interface UploadCallback {
        void onSuccess(String publicUrl);
        void onError(String message);
    }

    public static void uploadImage(Context context, Uri imageUri, UploadCallback callback) {
        new Thread(() -> {
            try {
                byte[] imageData = getBytes(context, imageUri);
                if (imageData == null) {
                    callback.onError("Failed to read image data");
                    return;
                }

                String fileName = System.currentTimeMillis() + ".jpg";
                String uploadUrl = SUPABASE_URL + "/storage/v1/object/" + BUCKET_NAME + "/" + fileName;

                OkHttpClient client = new OkHttpClient();
                RequestBody body = RequestBody.create(imageData, MediaType.parse("image/jpeg"));
                
                Request request = new Request.Builder()
                        .url(uploadUrl)
                        .post(body)
                        .addHeader("Authorization", "Bearer " + SUPABASE_KEY)
                        .addHeader("apiKey", SUPABASE_KEY)
                        .addHeader("Content-Type", "image/jpeg")
                        .build();

                try (Response response = client.newCall(request).execute()) {
                    if (response.isSuccessful()) {
                        String publicUrl = SUPABASE_URL + "/storage/v1/object/public/" + BUCKET_NAME + "/" + fileName;
                        callback.onSuccess(publicUrl);
                    } else {
                        String errorMsg = response.body() != null ? response.body().string() : "Unknown error";
                        Log.e(TAG, "Upload failed: " + errorMsg);
                        callback.onError("Upload failed: " + response.code());
                    }
                }
            } catch (Exception e) {
                Log.e(TAG, "Error uploading image", e);
                callback.onError(e.getMessage());
            }
        }).start();
    }

    private static byte[] getBytes(Context context, Uri uri) throws IOException {
        InputStream inputStream = context.getContentResolver().openInputStream(uri);
        if (inputStream == null) return null;
        
        ByteArrayOutputStream byteBuffer = new ByteArrayOutputStream();
        int bufferSize = 1024;
        byte[] buffer = new byte[bufferSize];

        int len;
        while ((len = inputStream.read(buffer)) != -1) {
            byteBuffer.write(buffer, 0, len);
        }
        return byteBuffer.toByteArray();
    }
}
