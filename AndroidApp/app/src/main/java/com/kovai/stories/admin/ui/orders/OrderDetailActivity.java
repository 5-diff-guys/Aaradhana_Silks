package com.kovai.stories.admin.ui.orders;

import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.MenuItem;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import com.bumptech.glide.Glide;
import com.google.android.material.appbar.MaterialToolbar;
import com.kovai.stories.admin.R;
import com.kovai.stories.admin.api.ApiClient;
import com.kovai.stories.admin.api.ApiService;
import com.kovai.stories.admin.models.Order;
import java.util.List;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class OrderDetailActivity extends AppCompatActivity {
    public static final String EXTRA_ORDER_ID = "order_id";

    private TextView tvCustomerName, tvCustomerEmail, tvCustomerPhone, tvShippingAddress;
    private TextView tvPaymentMethod, tvOrderStatus, tvTotalAmount;
    private LinearLayout layoutItems;
    private ProgressBar progressBar;
    private ApiService apiService;
    private String orderId;

    public static void start(Context context, String orderId) {
        Intent intent = new Intent(context, OrderDetailActivity.class);
        intent.putExtra(EXTRA_ORDER_ID, orderId);
        context.startActivity(intent);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_order_detail);

        orderId = getIntent().getStringExtra(EXTRA_ORDER_ID);
        if (orderId == null) {
            finish();
            return;
        }

        apiService = ApiClient.getApiService(this);

        initViews();
        loadOrderDetails();
    }

    private void initViews() {
        MaterialToolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        if (getSupportActionBar() != null) {
            getSupportActionBar().setDisplayHomeAsUpEnabled(true);
            getSupportActionBar().setTitle("Order #" + orderId);
        }

        tvCustomerName = findViewById(R.id.tvCustomerName);
        tvCustomerEmail = findViewById(R.id.tvCustomerEmail);
        tvCustomerPhone = findViewById(R.id.tvCustomerPhone);
        tvShippingAddress = findViewById(R.id.tvShippingAddress);
        
        tvPaymentMethod = findViewById(R.id.tvPaymentMethod);
        tvOrderStatus = findViewById(R.id.tvOrderStatus);
        tvTotalAmount = findViewById(R.id.tvTotalAmount);
        
        layoutItems = findViewById(R.id.layoutItems);
        progressBar = findViewById(R.id.progressBar);
    }

    private void loadOrderDetails() {
        progressBar.setVisibility(View.VISIBLE);
        
        apiService.getOrderById(orderId).enqueue(new Callback<Order>() {
            @Override
            public void onResponse(Call<Order> call, Response<Order> response) {
                if (isFinishing()) return;
                progressBar.setVisibility(View.GONE);

                if (response.isSuccessful() && response.body() != null) {
                    displayOrderDetails(response.body());
                } else {
                    Toast.makeText(OrderDetailActivity.this, "Failed to load order: " + response.code(), Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<Order> call, Throwable t) {
                if (isFinishing()) return;
                progressBar.setVisibility(View.GONE);
                Toast.makeText(OrderDetailActivity.this, "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void displayOrderDetails(Order order) {
        tvCustomerName.setText(order.getCustomerName());
        tvCustomerEmail.setText(order.getCustomerEmail());
        
        // Use real phone and address or N/A fallback
        String phone = order.getCustomerPhone();
        tvCustomerPhone.setText(phone != null && !phone.isEmpty() ? phone : "N/A");
        
        String address = order.getShippingAddress();
        tvShippingAddress.setText(formatAddress(address));

        tvPaymentMethod.setText(order.getPaymentMethod());
        tvOrderStatus.setText(order.getStatus());
        tvTotalAmount.setText("₹" + Math.round(order.getTotal()));
        
        // Status Colors
        if ("DELIVERED".equalsIgnoreCase(order.getStatus())) {
            tvOrderStatus.setTextColor(getColor(R.color.stat_green));
        } else if ("CANCELLED".equalsIgnoreCase(order.getStatus())) {
            tvOrderStatus.setTextColor(getColor(R.color.error));
        } else {
            tvOrderStatus.setTextColor(getColor(R.color.stat_orange));
        }

        layoutItems.removeAllViews();
        List<Order.OrderItem> items = order.getItems();
        if (items != null) {
            LayoutInflater inflater = LayoutInflater.from(this);
            for (Order.OrderItem item : items) {
                View itemView = inflater.inflate(R.layout.item_order_detail_product, layoutItems, false);
                
                TextView tvProductName = itemView.findViewById(R.id.tvProductName);
                TextView tvQuantity = itemView.findViewById(R.id.tvQuantity);
                TextView tvPrice = itemView.findViewById(R.id.tvPrice);
                ImageView ivProduct = itemView.findViewById(R.id.ivProduct);

                tvProductName.setText(item.getProductName());
                tvQuantity.setText("Qty: " + item.getQuantity());
                tvPrice.setText("₹" + Math.round(item.getPrice()));
                
                if (item.getImage() != null && !item.getImage().isEmpty()) {
                    Glide.with(this)
                        .load(item.getImage())
                        .placeholder(R.mipmap.ic_launcher) 
                        .error(R.mipmap.ic_launcher)
                        .into(ivProduct);
                } else {
                    ivProduct.setImageResource(R.mipmap.ic_launcher); 
                } 

                layoutItems.addView(itemView);
            }
        }
    }

    private String formatAddress(String rawAddress) {
        if (rawAddress == null || rawAddress.isEmpty()) return "N/A";
        
        // Handle raw object string format: {key=value, key=value}
        if (rawAddress.startsWith("{") && rawAddress.contains("address=")) {
            try {
                String content = rawAddress;
                // Remove outer braces if present
                if (content.startsWith("{") && content.endsWith("}")) {
                    content = content.substring(1, content.length() - 1);
                }

                String address = extractValue(content, "address");
                String city = extractValue(content, "city");
                String state = extractValue(content, "state");
                String pincode = extractValue(content, "pincode");
                
                StringBuilder formatted = new StringBuilder();
                if (!address.isEmpty()) formatted.append(address);
                if (!city.isEmpty()) {
                    if (formatted.length() > 0) formatted.append(", ");
                    formatted.append(city);
                }
                if (!state.isEmpty()) {
                    if (formatted.length() > 0) formatted.append(", ");
                    formatted.append(state);
                }
                if (!pincode.isEmpty()) {
                    if (formatted.length() > 0) formatted.append(" - ");
                    formatted.append(pincode);
                }
                
                String result = formatted.toString();
                return result.isEmpty() ? rawAddress : result;
            } catch (Exception e) {
                return rawAddress;
            }
        }
        return rawAddress;
    }
    
    private String extractValue(String source, String key) {
        String keyPattern = key + "=";
        int start = source.indexOf(keyPattern);
        if (start == -1) return "";
        
        start += keyPattern.length();
        
        // The keys we expect to find in the string
        String[] keys = {"fullName=", "email=", "phone=", "address=", "city=", "state=", "pincode=", "landmark="};
        
        int end = source.length();
        int nextKeyIndex = -1;
        
        for (String k : keys) {
            // searching for ", key="
            int kIndex = source.indexOf(", " + k, start);
            if (kIndex != -1) {
                if (nextKeyIndex == -1 || kIndex < nextKeyIndex) {
                    nextKeyIndex = kIndex;
                }
            }
        }
        
        if (nextKeyIndex != -1) {
            end = nextKeyIndex;
        }
        
        return source.substring(start, end).trim();
    }

    @Override
    public boolean onOptionsItemSelected(@NonNull MenuItem item) {
        if (item.getItemId() == android.R.id.home) {
            finish();
            return true;
        }
        return super.onOptionsItemSelected(item);
    }
}
