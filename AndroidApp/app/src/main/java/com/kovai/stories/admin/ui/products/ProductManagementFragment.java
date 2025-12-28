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
        adapter = new ProductAdapter(products, this::onProductClick, this::onDeleteClick, this::onLoadMoreClick);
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
        if (currentPage == 0) {
            progressBar.setVisibility(View.VISIBLE);
        }
        
        ApiService apiService = ApiClient.getClient(requireContext()).create(ApiService.class);
        Call<List<Product>> call = apiService.getProducts(currentPage, 10);
        
        call.enqueue(new Callback<List<Product>>() {
            @Override
            public void onResponse(Call<List<Product>> call, Response<List<Product>> response) {
                if (!isAdded()) return;
                isLoading = false;
                if (progressBar != null) progressBar.setVisibility(View.GONE);
                if (swipeRefresh != null) swipeRefresh.setRefreshing(false);
                adapter.setFooterLoading(false);
                
                if (response.isSuccessful() && response.body() != null) {
                    List<Product> newProducts = response.body();
                    products.addAll(newProducts);
                    
                    boolean hasMore = newProducts.size() >= 10;
                    if (hasMore) {
                        currentPage++;
                    }
                    
                    adapter.setShowFooter(hasMore);
                    adapter.notifyDataSetChanged();
                } else {
                    Toast.makeText(requireContext(), "Failed to load products: " + response.code(), Toast.LENGTH_SHORT).show();
                    adapter.setShowFooter(false); // Hide footer on error or ensure proper state
                }
            }

            @Override
            public void onFailure(Call<List<Product>> call, Throwable t) {
                if (!isAdded()) return;
                isLoading = false;
                if (progressBar != null) progressBar.setVisibility(View.GONE);
                if (swipeRefresh != null) swipeRefresh.setRefreshing(false);
                adapter.setFooterLoading(false);
                Toast.makeText(requireContext(), "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void onLoadMoreClick() {
        adapter.setFooterLoading(true);
        loadProducts();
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
        android.app.AlertDialog.Builder builder = new android.app.AlertDialog.Builder(requireContext());
        View view = getLayoutInflater().inflate(R.layout.dialog_edit_product, null);
        builder.setView(view);

        android.app.AlertDialog dialog = builder.create();

        com.google.android.material.textfield.TextInputEditText etName = view.findViewById(R.id.etName);
        com.google.android.material.textfield.TextInputEditText etPrice = view.findViewById(R.id.etPrice);
        com.google.android.material.textfield.TextInputEditText etDescription = view.findViewById(R.id.etDescription);
        com.google.android.material.checkbox.MaterialCheckBox cbDiscountActive = view.findViewById(R.id.cbDiscountActive);
        com.google.android.material.textfield.TextInputEditText etDiscountPercentage = view.findViewById(R.id.etDiscountPercentage);
        com.google.android.material.textfield.TextInputLayout tilDiscountPercentage = view.findViewById(R.id.tilDiscountPercentage);
        android.widget.TextView tvDiscountedPrice = view.findViewById(R.id.tvDiscountedPrice);
        com.google.android.material.button.MaterialButton btnSave = view.findViewById(R.id.btnSave);

        // Pre-fill data
        etName.setText(product.getName());
        etPrice.setText(String.valueOf(product.getPrice()));
        etDescription.setText(product.getDescription());
        
        boolean isDiscountActive = product.getIsDiscountActive() != null && product.getIsDiscountActive();
        cbDiscountActive.setChecked(isDiscountActive);
        tilDiscountPercentage.setVisibility(isDiscountActive ? View.VISIBLE : View.GONE);
        
        if (product.getDiscountPercentage() != null) {
            etDiscountPercentage.setText(String.valueOf(product.getDiscountPercentage()));
        }

        Runnable updateDiscountPrice = () -> {
            try {
                double price = Double.parseDouble(etPrice.getText().toString());
                double discount = 0;
                if (cbDiscountActive.isChecked()) {
                    String discountStr = etDiscountPercentage.getText().toString();
                    if (!discountStr.isEmpty()) {
                        discount = Double.parseDouble(discountStr);
                    }
                }
                
                if (cbDiscountActive.isChecked() && discount > 0) {
                    double discountedPrice = price - (price * discount / 100);
                    tvDiscountedPrice.setText(String.format("Discounted Price: ₹%.2f", discountedPrice));
                    tvDiscountedPrice.setVisibility(View.VISIBLE);
                } else {
                    tvDiscountedPrice.setVisibility(View.GONE);
                }
            } catch (NumberFormatException e) {
                tvDiscountedPrice.setVisibility(View.GONE);
            }
        };

        // Listeners for dynamic updates
        cbDiscountActive.setOnCheckedChangeListener((buttonView, isChecked) -> {
            tilDiscountPercentage.setVisibility(isChecked ? View.VISIBLE : View.GONE);
            updateDiscountPrice.run();
        });

        android.text.TextWatcher textWatcher = new android.text.TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                updateDiscountPrice.run();
            }
            @Override
            public void afterTextChanged(android.text.Editable s) {}
        };

        etPrice.addTextChangedListener(textWatcher);
        etDiscountPercentage.addTextChangedListener(textWatcher);
        
        // Initial calculation
        updateDiscountPrice.run();

        btnSave.setOnClickListener(v -> {
            String name = etName.getText().toString();
            String priceStr = etPrice.getText().toString();
            String description = etDescription.getText().toString();
            
            if (name.isEmpty() || priceStr.isEmpty()) {
                Toast.makeText(requireContext(), "Name and Price are required", Toast.LENGTH_SHORT).show();
                return;
            }

            double price = Double.parseDouble(priceStr);
            product.setName(name);
            product.setPrice(price);
            product.setDescription(description);
            
            product.setIsDiscountActive(cbDiscountActive.isChecked());
            if (cbDiscountActive.isChecked()) {
                String discountStr = etDiscountPercentage.getText().toString();
                if (!discountStr.isEmpty()) {
                    product.setDiscountPercentage(Double.parseDouble(discountStr));
                } else {
                    product.setDiscountPercentage(0.0);
                }
            } else {
                product.setDiscountPercentage(0.0);
            }
            
            // Call API
            updateProduct(product, dialog);
        });

        dialog.show();
    }

    private void updateProduct(Product product, android.app.AlertDialog dialog) {
        ApiService apiService = ApiClient.getClient(requireContext()).create(ApiService.class);
        Call<Product> call = apiService.updateProduct(product.getId(), product);
        
        call.enqueue(new Callback<Product>() {
            @Override
            public void onResponse(Call<Product> call, Response<Product> response) {
                if (response.isSuccessful()) {
                    Toast.makeText(requireContext(), "Product updated successfully", Toast.LENGTH_SHORT).show();
                    adapter.notifyDataSetChanged(); // Refresh list to show changes
                    dialog.dismiss();
                } else {
                    Toast.makeText(requireContext(), "Failed to update: " + response.code(), Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<Product> call, Throwable t) {
                Toast.makeText(requireContext(), "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
}

