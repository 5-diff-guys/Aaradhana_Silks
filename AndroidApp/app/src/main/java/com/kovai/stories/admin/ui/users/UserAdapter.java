package com.kovai.stories.admin.ui.users;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.cardview.widget.CardView;
import androidx.recyclerview.widget.RecyclerView;
import com.kovai.stories.admin.R;
import com.kovai.stories.admin.models.UserSummary;
import com.kovai.stories.admin.utils.DateUtils;
import java.util.List;

public class UserAdapter extends RecyclerView.Adapter<UserAdapter.ViewHolder> {
    private List<UserSummary> users;
    private OnViewOrdersListener listener;

    public interface OnViewOrdersListener {
        void onViewOrders(UserSummary user);
    }

    public UserAdapter(List<UserSummary> users, OnViewOrdersListener listener) {
        this.users = users;
        this.listener = listener;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_user, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        UserSummary user = users.get(position);
        
        holder.tvName.setText(user.getCustomerName() != null ? user.getCustomerName() : "N/A");
        holder.tvEmail.setText(user.getCustomerEmail());
        holder.tvTotalOrders.setText(String.valueOf(user.getTotalOrders()));
        holder.tvTotalSpent.setText("₹" + String.format("%.2f", user.getTotalAmount()));
        holder.tvPendingOrders.setText(String.valueOf(user.getPendingOrders()));
        holder.tvPendingPayments.setText(String.valueOf(user.getPendingPayments()));
        
        holder.tvLastOrder.setText(DateUtils.formatDate(user.getLastOrderDate()));
        
        holder.btnViewOrders.setOnClickListener(v -> {
            android.content.Intent intent = new android.content.Intent(holder.itemView.getContext(), UserOrdersActivity.class);
            intent.putExtra("user_email", user.getCustomerEmail());
            intent.putExtra("user_name", user.getCustomerName());
            holder.itemView.getContext().startActivity(intent);
        });
    }

    @Override
    public int getItemCount() {
        return users.size();
    }

    static class ViewHolder extends RecyclerView.ViewHolder {
        CardView cardView;
        TextView tvName, tvEmail, tvTotalOrders, tvTotalSpent, tvPendingOrders, tvPendingPayments, tvLastOrder;
        TextView btnViewOrders;

        ViewHolder(@NonNull View itemView) {
            super(itemView);
            cardView = itemView.findViewById(R.id.cardView);
            tvName = itemView.findViewById(R.id.tvName);
            tvEmail = itemView.findViewById(R.id.tvEmail);
            tvTotalOrders = itemView.findViewById(R.id.tvTotalOrders);
            tvTotalSpent = itemView.findViewById(R.id.tvTotalSpent);
            tvPendingOrders = itemView.findViewById(R.id.tvPendingOrders);
            tvPendingPayments = itemView.findViewById(R.id.tvPendingPayments);
            tvLastOrder = itemView.findViewById(R.id.tvLastOrder);
            btnViewOrders = itemView.findViewById(R.id.btnViewOrders);
        }
    }
}

