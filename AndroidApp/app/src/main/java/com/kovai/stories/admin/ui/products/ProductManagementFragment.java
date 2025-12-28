package com.kovai.stories.admin.ui.products;

import android.content.Intent;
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
import com.google.android.material.floatingactionbutton.FloatingActionButton;
import com.kovai.stories.admin.R;
import com.kovai.stories.admin.api.ApiClient;
import com.kovai.stories.admin.api.ApiService;
import com.kovai.stories.admin.models.Product;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;
import java.util.ArrayList;
import java.util.List;

public class ProductManagementFragment extends Fragment {
    private RecyclerView recyclerView;
    private ProgressBar progressBar;
    private SwipeRefreshLayout swipeRefresh;
    private FloatingActionButton fabAdd;
    private ProductAdapter adapter;
    private List<Product> products = new ArrayList<>();
    private int currentPage = 0;
    private boolean isLoading = false;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_products, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        
        recyclerView = view.findViewById(R.id.recyclerView);
        progressBar = view.findViewById(R.id.progressBar);
        swipeRefresh = view.findViewById(R.id.swipeRefresh);
        fabAdd = view.findViewById(R.id.fabAdd);
        
        recyclerView.setLayoutManager(new LinearLayoutManager(requireContext()));
        adapter = new ProductAdapter(products, this::onProductClick, this::onDeleteClick);
        recyclerView.setAdapter(adapter);
        
        swipeRefresh.setOnRefreshListener(() -> {
            currentPage = 0;
            products.clear();
            loadProducts();
        });
        
        fabAdd.setOnClickListener(v -> showAddProductDialog());
        
        loadProducts();
    }

    private void loadProducts() {
        if (isLoading) return;
        isLoading = true;
        progressBar.setVisibility(View.VISIBLE);
        
        ApiService apiService = ApiClient.getClient(requireContext()).create(ApiService.class);
        Call<List<Product>> call = apiService.getProducts(currentPage, 10);
        
        call.enqueue(new Callback<List<Product>>() {
            @Override
            public void onResponse(Call<List<Product>> call, Response<List<Product>> response) {
                if (!isAdded()) return;
                isLoading = false;
                if (progressBar != null) progressBar.setVisibility(View.GONE);
                if (swipeRefresh != null) swipeRefresh.setRefreshing(false);
                
                if (response.isSuccessful() && response.body() != null) {
                    products.addAll(response.body());
                    adapter.notifyDataSetChanged();
                    if (response.body().size() < 10) {
                        // No more data
                    } else {
                        currentPage++;
                    }
                } else {
                    Toast.makeText(requireContext(), "Failed to load products: " + response.code(), Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<List<Product>> call, Throwable t) {
                if (!isAdded()) return;
                isLoading = false;
                if (progressBar != null) progressBar.setVisibility(View.GONE);
                if (swipeRefresh != null) swipeRefresh.setRefreshing(false);
                Toast.makeText(requireContext(), "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void onProductClick(Product product) {
        // Show edit dialog
        showEditProductDialog(product);
    }

    private void onDeleteClick(Product product) {
        ApiService apiService = ApiClient.getClient(requireContext()).create(ApiService.class);
        Call<Void> call = apiService.deleteProduct(product.getId());
        
        call.enqueue(new Callback<Void>() {
            @Override
            public void onResponse(Call<Void> call, Response<Void> response) {
                if (response.isSuccessful()) {
                    products.remove(product);
                    adapter.notifyDataSetChanged();
                    Toast.makeText(requireContext(), "Product deleted", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<Void> call, Throwable t) {
                Toast.makeText(requireContext(), "Failed to delete product", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private final androidx.activity.result.ActivityResultLauncher<Intent> addProductLauncher = registerForActivityResult(
            new androidx.activity.result.contract.ActivityResultContracts.StartActivityForResult(),
            result -> {
                if (result.getResultCode() == android.app.Activity.RESULT_OK) {
                    currentPage = 1;
                    products.clear();
                    loadProducts();
                }
            }
    );

    private void showAddProductDialog() {
        Intent intent = new Intent(requireContext(), AddProductActivity.class);
        addProductLauncher.launch(intent);
    }

    private void showEditProductDialog(Product product) {
        // Implement edit product dialog if needed
        Toast.makeText(requireContext(), "Edit product feature coming soon", Toast.LENGTH_SHORT).show();
    }
}

