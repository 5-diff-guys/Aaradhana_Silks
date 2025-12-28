package com.kovai.stories.admin.utils;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

public class DateUtils {
    public static String formatDate(String dateStr) {
        if (dateStr == null || dateStr.isEmpty() || dateStr.equalsIgnoreCase("null")) {
            return "N/A";
        }
        
        // Clean up the string if it has the "TT" double T issue or is unusual
        String cleanDate = dateStr.replace("TT", "T");
        
        // Simple subset for ISO formats
        // Format from backend: 2025-12-09T05:24:18.47
        SimpleDateFormat[] inputFormats = {
            new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS", Locale.getDefault()),
            new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.getDefault()),
            new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.getDefault()),
            new SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
        };
        
        SimpleDateFormat outputFormat = new SimpleDateFormat("dd MMM yyyy", Locale.getDefault());
        
        for (SimpleDateFormat format : inputFormats) {
            try {
                format.setTimeZone(TimeZone.getTimeZone("UTC"));
                Date date = format.parse(cleanDate);
                if (date != null) {
                    return outputFormat.format(date);
                }
            } catch (Exception ignored) {
            }
        }
        
        // Final fallback: return a cleaned portion of the string
        try {
            if (cleanDate.contains("T")) {
                String datePart = cleanDate.split("T")[0];
                return datePart;
            }
        } catch (Exception ignored) {}
        
        return cleanDate;
    }
}
