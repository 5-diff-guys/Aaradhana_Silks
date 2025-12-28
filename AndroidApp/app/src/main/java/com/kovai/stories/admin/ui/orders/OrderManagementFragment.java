package com.kovai.stories.admin.ui.orders;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ProgressBar;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;
import com.kovai.stories.admin.R;
import com.kovai.stories.admin.api.ApiClient;
import com.kovai.stories.admin.api.ApiService;
import com.kovai.stories.admin.models.Order;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class OrderManagementFragment extends Fragment {
    private RecyclerView recyclerView;
    private ProgressBar progressBar;
    private SwipeRefreshLayout swipeRefresh;
    private OrderAdapter adapter;
    private List<Order> orders = new ArrayList<>();

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_orders, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        
        recyclerView = view.findViewById(R.id.recyclerView);
        progressBar = view.findViewById(R.id.progressBar);
        swipeRefresh = view.findViewById(R.id.swipeRefresh);
        
        recyclerView.setLayoutManager(new LinearLayoutManager(requireContext()));
        adapter = new OrderAdapter(orders, this::onStatusChange, this::onPaymentStatusChange);
        recyclerView.setAdapter(adapter);
        
        swipeRefresh.setOnRefreshListener(this::loadOrders);
        
        loadOrders();
    }

    private void loadOrders() {
        progressBar.setVisibility(View.VISIBLE);
        
        ApiService apiService = ApiClient.getClient(requireContext()).create(ApiService.class);
        Call<List<Order>> call = apiService.getAllOrders();
        
        call.enqueue(new Callback<List<Order>>() {
            @Override
            public void onResponse(Call<List<Order>> call, Response<List<Order>> response) {
                if (!isAdded()) return;
                if (progressBar != null) progressBar.setVisibility(View.GONE);
                if (swipeRefresh != null) swipeRefresh.setRefreshing(false);
                
                if (response.isSuccessful() && response.body() != null) {
                    orders.clear();
                    orders.addAll(response.body());
                    adapter.notifyDataSetChanged();
                } else {
                    Toast.makeText(requireContext(), "Failed to load orders: " + response.code(), Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<List<Order>> call, Throwable t) {
                if (!isAdded()) return;
                if (progressBar != null) progressBar.setVisibility(View.GONE);
                if (swipeRefresh != null) swipeRefresh.setRefreshing(false);
                Toast.makeText(requireContext(), "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void onStatusChange(Order order, String newStatus) {
        ApiService apiService = ApiClient.getClient(requireContext()).create(ApiService.class);
        Map<String, String> body = new HashMap<>();
        body.put("status", newStatus);
        
        Call<Order> call = apiService.updateOrderStatus(order.getId(), body);
        call.enqueue(new Callback<Order>() {
            @Override
            public void onResponse(Call<Order> call, Response<Order> response) {
                if (response.isSuccessful()) {
                    order.setStatus(newStatus);
                    adapter.notifyDataSetChanged();
                    Toast.makeText(requireContext(), "Order status updated", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<Order> call, Throwable t) {
                Toast.makeText(requireContext(), "Failed to update status", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void onPaymentStatusChange(Order order, String newStatus) {
        ApiService apiService = ApiClient.getClient(requireContext()).create(ApiService.class);
        Map<String, String> body = new HashMap<>();
        body.put("paymentStatus", newStatus);
        
        Call<Order> call = apiService.updatePaymentStatus(order.getId(), body);
        call.enqueue(new Callback<Order>() {
            @Override
            public void onResponse(Call<Order> call, Response<Order> response) {
                if (response.isSuccessful()) {
                    order.setPaymentStatus(newStatus);
                    adapter.notifyDataSetChanged();
                    Toast.makeText(requireContext(), "Payment status updated", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<Order> call, Throwable t) {
                Toast.makeText(requireContext(), "Failed to update payment status", Toast.LENGTH_SHORT).show();
            }
        });
    }
}

