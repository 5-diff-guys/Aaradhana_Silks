package com.kovai.stories.admin.ui.products;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.cardview.widget.CardView;
import androidx.recyclerview.widget.RecyclerView;
import com.bumptech.glide.Glide;
import com.kovai.stories.admin.R;
import com.kovai.stories.admin.models.Product;
import java.text.NumberFormat;
import java.util.List;
import java.util.Locale;

public class ProductAdapter extends RecyclerView.Adapter<RecyclerView.ViewHolder> {
    private static final int VIEW_TYPE_ITEM = 0;
    private static final int VIEW_TYPE_FOOTER = 1;

    private List<Product> products;
    private OnProductClickListener clickListener;
    private OnDeleteClickListener deleteListener;
    private OnLoadMoreClickListener loadMoreListener;
    private boolean showFooter = false;
    private boolean isFooterLoading = false;

    public interface OnProductClickListener {
        void onProductClick(Product product);
    }

    public interface OnDeleteClickListener {
        void onDeleteClick(Product product);
    }

    public interface OnLoadMoreClickListener {
        void onLoadMoreClick();
    }

    public ProductAdapter(List<Product> products, OnProductClickListener clickListener, OnDeleteClickListener deleteListener, OnLoadMoreClickListener loadMoreListener) {
        this.products = products;
        this.clickListener = clickListener;
        this.deleteListener = deleteListener;
        this.loadMoreListener = loadMoreListener;
    }

    public void setShowFooter(boolean showFooter) {
        this.showFooter = showFooter;
        notifyDataSetChanged();
    }

    public void setFooterLoading(boolean loading) {
        this.isFooterLoading = loading;
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public RecyclerView.ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        if (viewType == VIEW_TYPE_FOOTER) {
            View view = LayoutInflater.from(parent.getContext())
                    .inflate(R.layout.item_load_more, parent, false);
            return new FooterViewHolder(view);
        }
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_product, parent, false);
        return new ProductViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull RecyclerView.ViewHolder holder, int position) {
        if (holder instanceof ProductViewHolder) {
            Product product = products.get(position);
            ProductViewHolder productHolder = (ProductViewHolder) holder;
            
            productHolder.tvName.setText(product.getName());
            productHolder.tvPrice.setText("₹" + product.getPrice());
            productHolder.tvStock.setText("Stock: " + product.getStock());
            productHolder.tvCategory.setText(product.getCategory());
            
            if (product.getImages() != null && !product.getImages().isEmpty()) {
                Glide.with(productHolder.itemView.getContext())
                        .load(product.getImages().get(0))
                        .placeholder(android.R.drawable.ic_menu_gallery)
                        .error(android.R.drawable.ic_menu_report_image)
                        .into(productHolder.ivImage);
            } else {
                productHolder.ivImage.setImageResource(android.R.drawable.ic_menu_gallery);
            }
            
            productHolder.cardView.setOnClickListener(v -> clickListener.onProductClick(product));
            productHolder.btnDelete.setOnClickListener(v -> deleteListener.onDeleteClick(product));
        } else if (holder instanceof FooterViewHolder) {
            FooterViewHolder footerHolder = (FooterViewHolder) holder;
            if (isFooterLoading) {
                footerHolder.btnLoadMore.setVisibility(View.GONE);
                footerHolder.progressBar.setVisibility(View.VISIBLE);
            } else {
                footerHolder.btnLoadMore.setVisibility(View.VISIBLE);
                footerHolder.progressBar.setVisibility(View.GONE);
                footerHolder.btnLoadMore.setOnClickListener(v -> loadMoreListener.onLoadMoreClick());
            }
        }
    }

    @Override
    public int getItemCount() {
        return products.size() + (showFooter ? 1 : 0);
    }

    @Override
    public int getItemViewType(int position) {
        if (showFooter && position == products.size()) {
            return VIEW_TYPE_FOOTER;
        }
        return VIEW_TYPE_ITEM;
    }

    static class ProductViewHolder extends RecyclerView.ViewHolder {
        CardView cardView;
        ImageView ivImage;
        TextView tvName, tvPrice, tvStock, tvCategory;
        TextView btnDelete;

        ProductViewHolder(@NonNull View itemView) {
            super(itemView);
            cardView = itemView.findViewById(R.id.cardView);
            ivImage = itemView.findViewById(R.id.ivImage);
            tvName = itemView.findViewById(R.id.tvName);
            tvPrice = itemView.findViewById(R.id.tvPrice);
            tvStock = itemView.findViewById(R.id.tvStock);
            tvCategory = itemView.findViewById(R.id.tvCategory);
            btnDelete = itemView.findViewById(R.id.btnDelete);
        }
    }

    static class FooterViewHolder extends RecyclerView.ViewHolder {
        com.google.android.material.button.MaterialButton btnLoadMore;
        android.widget.ProgressBar progressBar;

        FooterViewHolder(@NonNull View itemView) {
            super(itemView);
            btnLoadMore = itemView.findViewById(R.id.btnLoadMore);
            progressBar = itemView.findViewById(R.id.progressBarLoadMore);
        }
    }
}
