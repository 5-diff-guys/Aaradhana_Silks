package com.kovai.kovai_stories.util;
import com.kovai.kovai_stories.model.Admin;
import com.kovai.kovai_stories.model.User;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import java.security.Key;
import java.util.Date;

public class JwtUtil {

    // ✅ Use a fixed secret key to prevent invalidation on server restart
    private static final String SECRET_KEY = "mySecretKeyForJWTTokensThatIs256BitsLongAndSecureEnoughForHMACAlgorithm";
    private static final Key key = Keys.hmacShaKeyFor(SECRET_KEY.getBytes());

    // Token validity - Extended to 7 days for better user experience
    private static final long EXPIRATION_TIME = 1000 * 60 * 60 * 24 * 7;

    // Generate token from User object
    public static String generateToken(User user) {
        return Jwts.builder()
                .setSubject(user.getId())           // use user ID as subject
                .claim("email", user.getEmail())    // custom claim
                .claim("role", "USER")              // Add USER role for regular users
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                .signWith(key)
                .compact();
    }

    // ✅ FIXED - Generate token from Admin object with proper role
    public static String generateToken(Admin admin) {
        return Jwts.builder()
                .setSubject(admin.getId())
                .claim("email", admin.getEmail())
                .claim("role", "ADMIN")             // Force ADMIN role for admin tokens
                .claim("name", admin.getName())
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                .signWith(key)
                .compact();
    }

    // Extract user ID from token
    public static String getUserId(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }

    // Extract role from token (for admin tokens)
    public static String getRole(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(key)
                    .build()
                    .parseClaimsJws(token)
                    .getBody()
                    .get("role", String.class);
        } catch (Exception e) {
            return "USER"; // Default to USER if no role claim
        }
    }

    // Extract email from token (for debugging)
    public static String getEmail(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(key)
                    .build()
                    .parseClaimsJws(token)
                    .getBody()
                    .get("email", String.class);
        } catch (Exception e) {
            return null;
        }
    }

    // Optional: validate token
    public static boolean validateToken(String token) {
        try {
            Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
