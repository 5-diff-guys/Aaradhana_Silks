package com.kovai.stories.admin.ui.orders;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ArrayAdapter;
import android.widget.Spinner;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.cardview.widget.CardView;
import androidx.recyclerview.widget.RecyclerView;
import com.kovai.stories.admin.R;
import com.kovai.stories.admin.models.Order;
import com.kovai.stories.admin.utils.DateUtils;
import com.kovai.stories.admin.ui.orders.OrderDetailActivity;
import java.util.List;

public class OrderAdapter extends RecyclerView.Adapter<OrderAdapter.ViewHolder> {
    private List<Order> orders;
    private OnStatusChangeListener statusListener;
    private OnPaymentStatusChangeListener paymentStatusListener;

    public interface OnStatusChangeListener {
        void onStatusChange(Order order, String newStatus);
    }

    public interface OnPaymentStatusChangeListener {
        void onPaymentStatusChange(Order order, String newStatus);
    }

    public OrderAdapter(List<Order> orders, OnStatusChangeListener statusListener, 
                       OnPaymentStatusChangeListener paymentStatusListener) {
        this.orders = orders;
        this.statusListener = statusListener;
        this.paymentStatusListener = paymentStatusListener;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_order, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        Order order = orders.get(position);
        
        holder.tvOrderId.setText("#" + order.getId());
        holder.tvCustomer.setText(order.getCustomerName() != null ? order.getCustomerName() : "N/A");
        holder.tvTotal.setText("₹" + Math.round(order.getTotal()));
        holder.tvPaymentMethod.setText(order.getPaymentMethod() != null ? order.getPaymentMethod() : "N/A");
        
        if (order.getItems() != null) {
            holder.tvItems.setText(order.getItems().size() + " items");
        } else {
            holder.tvItems.setText("0 items");
        }
        
        holder.tvDate.setText(DateUtils.formatDate(order.getCreatedAt()));

        holder.cardView.setOnClickListener(v -> {
            OrderDetailActivity.start(holder.itemView.getContext(), order.getId());
        });
        
        // Setup status spinner
        String[] statuses = {"PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"};
        ArrayAdapter<String> statusAdapter = new ArrayAdapter<>(holder.itemView.getContext(), 
                android.R.layout.simple_spinner_item, statuses);
        statusAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        holder.spinnerStatus.setAdapter(statusAdapter);
        
        if (order.getStatus() != null) {
            int statusPos = -1;
            for (int i = 0; i < statuses.length; i++) {
                if (statuses[i].equals(order.getStatus())) {
                    statusPos = i;
                    break;
                }
            }
            if (statusPos >= 0) {
                holder.spinnerStatus.setSelection(statusPos);
            }
        }
        
        holder.spinnerStatus.setOnItemSelectedListener(new android.widget.AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(android.widget.AdapterView<?> parent, View view, int pos, long id) {
                String newStatus = statuses[pos];
                if (statusListener != null && !newStatus.equals(order.getStatus())) {
                    statusListener.onStatusChange(order, newStatus);
                }
            }

            @Override
            public void onNothingSelected(android.widget.AdapterView<?> parent) {}
        });
        
        // Setup payment status spinner
        String[] paymentStatuses = {"PENDING", "COMPLETED", "FAILED"};
        ArrayAdapter<String> paymentAdapter = new ArrayAdapter<>(holder.itemView.getContext(), 
                android.R.layout.simple_spinner_item, paymentStatuses);
        paymentAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        holder.spinnerPaymentStatus.setAdapter(paymentAdapter);
        
        if (order.getPaymentStatus() != null) {
            int paymentStatusPos = -1;
            for (int i = 0; i < paymentStatuses.length; i++) {
                if (paymentStatuses[i].equals(order.getPaymentStatus())) {
                    paymentStatusPos = i;
                    break;
                }
            }
            if (paymentStatusPos >= 0) {
                holder.spinnerPaymentStatus.setSelection(paymentStatusPos);
            }
        }
        
        holder.spinnerPaymentStatus.setOnItemSelectedListener(new android.widget.AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(android.widget.AdapterView<?> parent, View view, int pos, long id) {
                String newStatus = paymentStatuses[pos];
                if (paymentStatusListener != null && !newStatus.equals(order.getPaymentStatus())) {
                    paymentStatusListener.onPaymentStatusChange(order, newStatus);
                }
            }

            @Override
            public void onNothingSelected(android.widget.AdapterView<?> parent) {}
        });
    }

    @Override
    public int getItemCount() {
        return orders.size();
    }

    public void setOrders(List<Order> orders) {
        this.orders = orders;
        notifyDataSetChanged();
    }

    static class ViewHolder extends RecyclerView.ViewHolder {
        CardView cardView;
        TextView tvOrderId, tvCustomer, tvItems, tvTotal, tvPaymentMethod, tvDate;
        Spinner spinnerStatus, spinnerPaymentStatus;

        ViewHolder(@NonNull View itemView) {
            super(itemView);
            cardView = itemView.findViewById(R.id.cardView);
            tvOrderId = itemView.findViewById(R.id.tvOrderId);
            tvCustomer = itemView.findViewById(R.id.tvCustomer);
            tvItems = itemView.findViewById(R.id.tvItems);
            tvTotal = itemView.findViewById(R.id.tvTotal);
            tvPaymentMethod = itemView.findViewById(R.id.tvPaymentMethod);
            tvDate = itemView.findViewById(R.id.tvDate);
            spinnerStatus = itemView.findViewById(R.id.spinnerStatus);
            spinnerPaymentStatus = itemView.findViewById(R.id.spinnerPaymentStatus);
        }
    }
}

