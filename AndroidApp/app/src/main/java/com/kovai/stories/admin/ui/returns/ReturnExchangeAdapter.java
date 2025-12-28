package com.kovai.stories.admin.ui.returns;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import com.kovai.stories.admin.R;
import com.kovai.stories.admin.models.ReturnExchangeRequest;
import com.kovai.stories.admin.utils.DateUtils;
import com.google.android.material.button.MaterialButton;
import java.util.List;

public class ReturnExchangeAdapter extends RecyclerView.Adapter<ReturnExchangeAdapter.ViewHolder> {
    private List<ReturnExchangeRequest> requests;
    private OnActionListener actionListener;

    public interface OnActionListener {
        void onAction(ReturnExchangeRequest request, String newStatus);
    }

    public ReturnExchangeAdapter(List<ReturnExchangeRequest> requests, OnActionListener actionListener) {
        this.requests = requests;
        this.actionListener = actionListener;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_return_request, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        ReturnExchangeRequest request = requests.get(position);
        
        holder.tvRequestId.setText("#" + request.getId().substring(Math.max(0, request.getId().length() - 6)));
        holder.tvOrderId.setText("Order: #" + request.getOrderId());
        holder.tvCustomerName.setText("Customer: " + (request.getCustomerName() != null ? request.getCustomerName() : "N/A"));
        holder.tvRequestType.setText(request.getRequestType());
        holder.tvReason.setText("Reason: " + request.getReason());
        holder.tvDate.setText(DateUtils.formatDate(request.getCreatedAt()));

        // Status badge colors
        if ("PENDING".equals(request.getStatus())) {
            holder.tvRequestType.setBackgroundResource(R.drawable.bg_badge_pending);
            holder.btnApprove.setVisibility(View.VISIBLE);
            holder.btnReject.setVisibility(View.VISIBLE);
            holder.btnComplete.setVisibility(View.GONE);
        } else if ("APPROVED".equals(request.getStatus())) {
            holder.tvRequestType.setBackgroundResource(R.drawable.bg_badge_confirmed); // Reusing confirmed badge
            holder.btnApprove.setVisibility(View.GONE);
            holder.btnReject.setVisibility(View.GONE);
            holder.btnComplete.setVisibility(View.VISIBLE);
        } else {
            holder.tvRequestType.setBackgroundResource(R.drawable.bg_badge_delivered); // Reusing delivered badge for completed/rejected
            holder.btnApprove.setVisibility(View.GONE);
            holder.btnReject.setVisibility(View.GONE);
            holder.btnComplete.setVisibility(View.GONE);
        }

        holder.btnApprove.setOnClickListener(v -> actionListener.onAction(request, "APPROVED"));
        holder.btnReject.setOnClickListener(v -> actionListener.onAction(request, "REJECTED"));
        holder.btnComplete.setOnClickListener(v -> actionListener.onAction(request, "COMPLETED"));
    }

    @Override
    public int getItemCount() {
        return requests.size();
    }

    public void setRequests(List<ReturnExchangeRequest> requests) {
        this.requests = requests;
        notifyDataSetChanged();
    }

    static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvRequestId, tvOrderId, tvCustomerName, tvRequestType, tvReason, tvDate;
        MaterialButton btnApprove, btnReject, btnComplete;

        ViewHolder(@NonNull View itemView) {
            super(itemView);
            tvRequestId = itemView.findViewById(R.id.tvRequestId);
            tvOrderId = itemView.findViewById(R.id.tvOrderId);
            tvCustomerName = itemView.findViewById(R.id.tvCustomerName);
            tvRequestType = itemView.findViewById(R.id.tvRequestType);
            tvReason = itemView.findViewById(R.id.tvReason);
            tvDate = itemView.findViewById(R.id.tvDate);
            btnApprove = itemView.findViewById(R.id.btnApprove);
            btnReject = itemView.findViewById(R.id.btnReject);
            btnComplete = itemView.findViewById(R.id.btnComplete);
        }
    }
}
