package com.kovai.stories.admin.ui.returns;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ProgressBar;
import android.widget.TextView;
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
import com.kovai.stories.admin.models.ReturnExchangeRequest;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ReturnExchangeFragment extends Fragment implements ReturnExchangeAdapter.OnActionListener {
    private RecyclerView recyclerView;
    private ReturnExchangeAdapter adapter;
    private SwipeRefreshLayout swipeRefresh;
    private ProgressBar progressBar;
    private TextView tvEmpty;
    private ApiService apiService;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_return_exchange, container, false);
        
        apiService = ApiClient.getApiService(requireContext());
        
        recyclerView = view.findViewById(R.id.recyclerView);
        swipeRefresh = view.findViewById(R.id.swipeRefresh);
        progressBar = view.findViewById(R.id.progressBar);
        tvEmpty = view.findViewById(R.id.tvEmpty);

        recyclerView.setLayoutManager(new LinearLayoutManager(getContext()));
        adapter = new ReturnExchangeAdapter(new ArrayList<>(), this);
        recyclerView.setAdapter(adapter);

        swipeRefresh.setOnRefreshListener(this::loadRequests);
        
        loadRequests();
        
        return view;
    }

    private void loadRequests() {
        progressBar.setVisibility(View.VISIBLE);
        tvEmpty.setVisibility(View.GONE);
        
        apiService.getReturnExchangeRequests().enqueue(new Callback<List<ReturnExchangeRequest>>() {
            @Override
            public void onResponse(Call<List<ReturnExchangeRequest>> call, Response<List<ReturnExchangeRequest>> response) {
                if (!isAdded()) return;
                progressBar.setVisibility(View.GONE);
                swipeRefresh.setRefreshing(false);
                
                if (response.isSuccessful() && response.body() != null) {
                    adapter.setRequests(response.body());
                    if (response.body().isEmpty()) {
                        tvEmpty.setVisibility(View.VISIBLE);
                    }
                } else {
                    Toast.makeText(getContext(), "Failed to load requests: " + response.code(), Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<List<ReturnExchangeRequest>> call, Throwable t) {
                if (!isAdded()) return;
                progressBar.setVisibility(View.GONE);
                swipeRefresh.setRefreshing(false);
                Toast.makeText(getContext(), "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    @Override
    public void onAction(ReturnExchangeRequest request, String newStatus) {
        Map<String, String> body = new HashMap<>();
        body.put("status", newStatus);
        
        apiService.updateReturnExchangeStatus(request.getId(), body).enqueue(new Callback<ReturnExchangeRequest>() {
            @Override
            public void onResponse(Call<ReturnExchangeRequest> call, Response<ReturnExchangeRequest> response) {
                if (!isAdded()) return;
                if (response.isSuccessful()) {
                    Toast.makeText(getContext(), "Status updated to " + newStatus, Toast.LENGTH_SHORT).show();
                    loadRequests();
                } else {
                    Toast.makeText(getContext(), "Failed to update status", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<ReturnExchangeRequest> call, Throwable t) {
                if (!isAdded()) return;
                Toast.makeText(getContext(), "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
}
