package com.kovai.stories.admin.api;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Log;
import okhttp3.Interceptor;
import okhttp3.Request;
import okhttp3.Response;
import java.io.IOException;

public class AuthInterceptor implements Interceptor {
    private Context context;

    public AuthInterceptor(Context context) {
        this.context = context;
    }

    @Override
    public Response intercept(Chain chain) throws IOException {
        Request original = chain.request();
        SharedPreferences prefs = context.getSharedPreferences("KovaiStoriesAdminPrefs", Context.MODE_PRIVATE);
        String token = prefs.getString("adminToken", null);
        Log.d("AuthInterceptor", "Intercepting request: " + original.url());
        Log.d("AuthInterceptor", "Token found: " + (token != null ? "Yes" : "No"));

        Request.Builder requestBuilder = original.newBuilder()
                .header("Content-Type", "application/json");

        if (token != null) {
            requestBuilder.header("Authorization", "Bearer " + token);
        }

        Request request = requestBuilder.build();
        return chain.proceed(request);
    }
}

