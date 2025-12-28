package com.kovai.stories.admin.api;

import com.kovai.stories.admin.models.*;
import retrofit2.Call;
import retrofit2.http.*;

import java.util.List;
import java.util.Map;

public interface ApiService {
    // Auth
    @POST("api/auth/admin/login")
    Call<LoginResponse> login(@Body LoginRequest request);

    // Dashboard
    @GET("api/dashboard/stats")
    Call<DashboardStats> getDashboardStats();

    // Products
    @GET("api/products")
    Call<List<Product>> getProducts(@Query("page") int page, @Query("size") int size);

    @POST("api/products")
    Call<Product> createProduct(@Body Product product);

    @PUT("api/products/{id}")
    Call<Product> updateProduct(@Path("id") String id, @Body Product product);

    @DELETE("api/products/{id}")
    Call<Void> deleteProduct(@Path("id") String id);

    @PUT("api/admin/products/{id}/discount")
    Call<DiscountResponse> updateDiscount(@Path("id") String id, @Body Map<String, Object> discount);

    // Orders
    @GET("api/admin/orders")
    Call<List<Order>> getAllOrders();

    @GET("api/orders/{id}")
    Call<Order> getOrderById(@Path("id") String id);

    @PUT("api/orders/{id}/status")
    Call<Order> updateOrderStatus(@Path("id") String id, @Body Map<String, String> status);

    @PUT("api/orders/{id}/update-payment-status")
    Call<Order> updatePaymentStatus(@Path("id") String id, @Body Map<String, String> status);

    // Users
    @GET("api/admin/user-orders/users-summary")
    Call<List<UserSummary>> getUsersSummary();

    @GET("api/admin/user-orders/email/{email}")
    Call<UserOrdersResponse> getUserOrdersByEmail(@Path("email") String email);

    // Return/Exchange
    @GET("api/admin/return-exchange")
    Call<List<ReturnExchangeRequest>> getReturnExchangeRequests();

    @PUT("api/admin/return-exchange/{id}/status")
    Call<ReturnExchangeRequest> updateReturnExchangeStatus(@Path("id") String id, @Body Map<String, String> status);

    // Complaints
    @GET("api/complaints")
    Call<List<Complaint>> getComplaints();
}

