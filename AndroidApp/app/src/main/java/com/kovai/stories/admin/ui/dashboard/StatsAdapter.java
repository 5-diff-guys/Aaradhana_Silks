package com.kovai.stories.admin.ui.dashboard;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.cardview.widget.CardView;
import androidx.recyclerview.widget.RecyclerView;
import com.kovai.stories.admin.R;
import com.kovai.stories.admin.models.DashboardStats;
import java.text.NumberFormat;
import java.util.Locale;

public class StatsAdapter extends RecyclerView.Adapter<StatsAdapter.ViewHolder> {
    private DashboardStats stats = new DashboardStats();

    public void setStats(DashboardStats stats) {
        this.stats = stats;
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_stat_card, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        NumberFormat formatter = NumberFormat.getCurrencyInstance(Locale.US);
        
        switch (position) {
            case 0:
                holder.tvTitle.setText("Total Revenue");
                holder.tvValue.setText(formatter.format(stats.getRevenue()));
                holder.cardView.setCardBackgroundColor(
                        androidx.core.content.ContextCompat.getColor(holder.itemView.getContext(), R.color.stat_blue));
                break;
            case 1:
                holder.tvTitle.setText("Products");
                holder.tvValue.setText(String.valueOf(stats.getProducts()));
                holder.cardView.setCardBackgroundColor(
                        androidx.core.content.ContextCompat.getColor(holder.itemView.getContext(), R.color.stat_purple));
                break;
            case 2:
                holder.tvTitle.setText("Users");
                holder.tvValue.setText(String.valueOf(stats.getUsers()));
                holder.cardView.setCardBackgroundColor(
                        androidx.core.content.ContextCompat.getColor(holder.itemView.getContext(), R.color.stat_green));
                break;
            case 3:
                holder.tvTitle.setText("Total Orders");
                holder.tvValue.setText(String.valueOf(stats.getOrders()));
                holder.cardView.setCardBackgroundColor(
                        androidx.core.content.ContextCompat.getColor(holder.itemView.getContext(), R.color.stat_orange));
                break;
        }
    }

    @Override
    public int getItemCount() {
        return 4;
    }

    static class ViewHolder extends RecyclerView.ViewHolder {
        CardView cardView;
        TextView tvTitle, tvValue;

        ViewHolder(@NonNull View itemView) {
            super(itemView);
            cardView = itemView.findViewById(R.id.cardView);
            tvTitle = itemView.findViewById(R.id.tvTitle);
            tvValue = itemView.findViewById(R.id.tvValue);
        }
    }
}

