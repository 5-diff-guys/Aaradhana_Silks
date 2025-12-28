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
    private EditText etName, etPrice, etStock, etCategory, etDescription;
    private ImageView ivProduct1, ivProduct2;
    private View layoutUpload1, layoutUpload2;
    private ProgressBar progressBar;
    private Uri selectedImageUri1, selectedImageUri2;
    private int activeImageRequest = 0; // 1 or 2
    private ApiService apiService;

    private final ActivityResultLauncher<String> imagePickerLauncher = registerForActivityResult(
            new ActivityResultContracts.GetContent(),
            uri -> {
                if (uri != null) {
                    if (activeImageRequest == 1) {
                        selectedImageUri1 = uri;
                        ivProduct1.setImageURI(uri);
                        ivProduct1.setVisibility(View.VISIBLE);
                        layoutUpload1.setVisibility(View.GONE);
                    } else if (activeImageRequest == 2) {
                        selectedImageUri2 = uri;
                        ivProduct2.setImageURI(uri);
                        ivProduct2.setVisibility(View.VISIBLE);
                        layoutUpload2.setVisibility(View.GONE);
                    }
                }
            }
    );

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
        
        ivProduct1 = findViewById(R.id.ivProduct1);
        layoutUpload1 = findViewById(R.id.layoutUpload1);
        
        ivProduct2 = findViewById(R.id.ivProduct2);
        layoutUpload2 = findViewById(R.id.layoutUpload2);
        
        progressBar = findViewById(R.id.progressBar);

        findViewById(R.id.cardImage1).setOnClickListener(v -> {
            activeImageRequest = 1;
            imagePickerLauncher.launch("image/*");
        });
        
        findViewById(R.id.cardImage2).setOnClickListener(v -> {
            activeImageRequest = 2;
            imagePickerLauncher.launch("image/*");
        });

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

        if (name.isEmpty() || priceStr.isEmpty() || stockStr.isEmpty() || category.isEmpty()) {
            Toast.makeText(this, "Please fill all text fields", Toast.LENGTH_SHORT).show();
            return;
        }

        if (selectedImageUri1 == null && selectedImageUri2 == null) {
            Toast.makeText(this, "Please select at least one image", Toast.LENGTH_SHORT).show();
            return;
        }

        double price = Double.parseDouble(priceStr);
        int stock = Integer.parseInt(stockStr);

        progressBar.setVisibility(View.VISIBLE);
        findViewById(R.id.btnAddProduct).setEnabled(false);

        List<String> uploadedImageUrls = new ArrayList<>();

        // Helper method to proceed with creation after images are uploaded
        Runnable completeCreation = () -> {
            createProductInBackend(name, price, stock, category, description, uploadedImageUrls);
        };

        // Recursive or Sequential Upload Check
        if (selectedImageUri1 != null) {
            SupabaseHelper.uploadImage(this, selectedImageUri1, new SupabaseHelper.UploadCallback() {
                @Override
                public void onSuccess(String publicUrl1) {
                    uploadedImageUrls.add(publicUrl1);
                    
                    // Now check second image
                    if (selectedImageUri2 != null) {
                        SupabaseHelper.uploadImage(AddProductActivity.this, selectedImageUri2, new SupabaseHelper.UploadCallback() {
                            @Override
                            public void onSuccess(String publicUrl2) {
                                uploadedImageUrls.add(publicUrl2);
                                completeCreation.run();
                            }

                            @Override
                            public void onError(String message) {
                                onUploadError(message);
                            }
                        });
                    } else {
                        completeCreation.run();
                    }
                }

                @Override
                public void onError(String message) {
                    onUploadError(message);
                }
            });
        } else if (selectedImageUri2 != null) {
            // Only image 2 selected (unlikely usage but possible)
             SupabaseHelper.uploadImage(this, selectedImageUri2, new SupabaseHelper.UploadCallback() {
                @Override
                public void onSuccess(String publicUrl2) {
                    uploadedImageUrls.add(publicUrl2);
                    completeCreation.run();
                }

                @Override
                public void onError(String message) {
                    onUploadError(message);
                }
            });
        }
    }

    private void onUploadError(String message) {
        runOnUiThread(() -> {
            progressBar.setVisibility(View.GONE);
            findViewById(R.id.btnAddProduct).setEnabled(true);
            Toast.makeText(AddProductActivity.this, "Image upload failed: " + message, Toast.LENGTH_SHORT).show();
        });
    }

    private void createProductInBackend(String name, double price, int stock, String category, String description, List<String> imageUrls) {
        Product product = new Product();
        product.setName(name);
        product.setPrice(price);
        product.setStock(stock);
        product.setCategory(category);
        product.setDescription(description);
        
        product.setImages(imageUrls);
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
                    Toast.makeText(AddProductActivity.this, "Failed to create product: " + response.code(), Toast.LENGTH_SHORT).show();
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
