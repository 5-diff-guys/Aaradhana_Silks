package com.kovai.stories.admin.ui.products;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;

import com.kovai.stories.admin.R;
import com.kovai.stories.admin.api.ApiClient;
import com.kovai.stories.admin.api.ApiService;
import com.kovai.stories.admin.models.Product;
import com.kovai.stories.admin.utils.SupabaseHelper;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class AddProductActivity extends AppCompatActivity {
    private EditText etName, etPrice, etStock, etCategory, etDescription, etSizes;
    private ImageView ivProduct;
    private View layoutUpload;
    private ProgressBar progressBar;
    private Uri selectedImageUri;
    private ApiService apiService;

    private final ActivityResultLauncher<String> imagePickerLauncher = registerForActivityResult(
            new ActivityResultContracts.GetContent(),
            uri -> {
                if (uri != null) {
                    try {
                        android.database.Cursor cursor = getContentResolver().query(uri, null, null, null, null);
                        if (cursor != null) {
                            int sizeIndex = cursor.getColumnIndex(android.provider.OpenableColumns.SIZE);
                            cursor.moveToFirst();
                            long fileSize = cursor.getLong(sizeIndex);
                            cursor.close();

                            if (fileSize > 300 * 1024) {
                                Toast.makeText(this, "Image size must be less than 300KB", Toast.LENGTH_LONG).show();
                                return;
                            }
                        }
                    } catch (Exception e) {
                        e.printStackTrace();
                    }

                    selectedImageUri = uri;
                    ivProduct.setImageURI(uri);
                    ivProduct.setVisibility(View.VISIBLE);
                    layoutUpload.setVisibility(View.GONE);
                }
            });

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_add_product);

        apiService = ApiClient.getApiService(this);
        initViews();
        setupToolbar();
    }

    private void initViews() {
        etName = findViewById(R.id.etName);
        etPrice = findViewById(R.id.etPrice);
        etStock = findViewById(R.id.etStock);
        etCategory = findViewById(R.id.etCategory);
        etDescription = findViewById(R.id.etDescription);
        etSizes = findViewById(R.id.etSizes);
        ivProduct = findViewById(R.id.ivProduct);
        layoutUpload = findViewById(R.id.layoutUpload);
        progressBar = findViewById(R.id.progressBar);

        findViewById(R.id.cardImage).setOnClickListener(v -> imagePickerLauncher.launch("image/*"));
        findViewById(R.id.btnAddProduct).setOnClickListener(v -> handleAddProduct());
    }

    private void setupToolbar() {
        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        if (getSupportActionBar() != null) {
            getSupportActionBar().setDisplayHomeAsUpEnabled(true);
            toolbar.setNavigationOnClickListener(v -> finish());
        }
    }

    private void handleAddProduct() {
        String name = etName.getText().toString().trim();
        String priceStr = etPrice.getText().toString().trim();
        String stockStr = etStock.getText().toString().trim();
        String category = etCategory.getText().toString().trim();
        String description = etDescription.getText().toString().trim();
        final String sizes = etSizes.getText().toString().trim();

        if (name.isEmpty() || priceStr.isEmpty() || stockStr.isEmpty() || category.isEmpty() ||
                description.isEmpty() || sizes.isEmpty() || selectedImageUri == null) {
            Toast.makeText(this, "All fields (Name, Price, Stock, Category, Sizes, Description, Image) are mandatory",
                    Toast.LENGTH_LONG).show();
            return;
        }

        double price = Double.parseDouble(priceStr);
        int stock = Integer.parseInt(stockStr);

        progressBar.setVisibility(View.VISIBLE);
        findViewById(R.id.btnAddProduct).setEnabled(false);

        // 1. Upload Image to Supabase
        SupabaseHelper.uploadImage(this, selectedImageUri, new SupabaseHelper.UploadCallback() {
            @Override
            public void onSuccess(String publicUrl) {
                // 2. Create Product in Backend
                createProductInBackend(name, price, stock, category, description, sizes, publicUrl);
            }

            @Override
            public void onError(String message) {
                runOnUiThread(() -> {
                    progressBar.setVisibility(View.GONE);
                    findViewById(R.id.btnAddProduct).setEnabled(true);
                    Toast.makeText(AddProductActivity.this, "Image upload failed: " + message, Toast.LENGTH_SHORT)
                            .show();
                });
            }
        });
    }

    private void createProductInBackend(String name, double price, int stock, String category, String description,
            String sizes, String imageUrl) {
        Product product = new Product();
        product.setName(name);
        product.setPrice(price);
        product.setStock(stock);
        product.setCategory(category);
        product.setDescription(description);

        if (sizes != null && !sizes.isEmpty()) {
            ArrayList<String> sizeList = new ArrayList<>();
            String[] sizeArray = sizes.split(",");
            for (String s : sizeArray) {
                String trimmed = s.trim();
                if (!trimmed.isEmpty()) {
                    sizeList.add(trimmed);
                }
            }
            product.setSize(sizeList);
        }

        List<String> images = new ArrayList<>();
        images.add(imageUrl);
        product.setImages(images);
        product.setStatus("ACTIVE");

        apiService.createProduct(product).enqueue(new Callback<Product>() {
            @Override
            public void onResponse(Call<Product> call, Response<Product> response) {
                progressBar.setVisibility(View.GONE);
                if (response.isSuccessful()) {
                    Toast.makeText(AddProductActivity.this, "Product created successfully", Toast.LENGTH_SHORT).show();
                    setResult(RESULT_OK);
                    finish();
                } else {
                    findViewById(R.id.btnAddProduct).setEnabled(true);
                    Toast.makeText(AddProductActivity.this, "Failed to create product: " + response.code(),
                            Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<Product> call, Throwable t) {
                progressBar.setVisibility(View.GONE);
                findViewById(R.id.btnAddProduct).setEnabled(true);
                Toast.makeText(AddProductActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
}
