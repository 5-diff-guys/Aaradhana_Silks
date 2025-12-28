package com.kovai.stories.admin.ui.complaints;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import com.kovai.stories.admin.R;
import com.kovai.stories.admin.models.Complaint;
import com.kovai.stories.admin.utils.DateUtils;
import java.util.List;

public class ComplaintAdapter extends RecyclerView.Adapter<ComplaintAdapter.ViewHolder> {
    private List<Complaint> complaints;

    public ComplaintAdapter(List<Complaint> complaints) {
        this.complaints = complaints;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_complaint, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        Complaint complaint = complaints.get(position);
        
        holder.tvSubject.setText(complaint.getSubject());
        holder.tvStatus.setText(complaint.getStatus());
        holder.tvUserInfo.setText(complaint.getName() + " (" + complaint.getEmail() + ")");
        holder.tvOrderNumber.setText("Order: " + (complaint.getOrderNumber() != null ? complaint.getOrderNumber() : "N/A"));
        holder.tvMessage.setText(complaint.getMessage());
        holder.tvDate.setText(DateUtils.formatDate(complaint.getCreatedAt()));

        // Status badge colors
        if ("OPEN".equals(complaint.getStatus())) {
            holder.tvStatus.setBackgroundResource(R.drawable.bg_badge_pending);
        } else if ("CLOSED".equals(complaint.getStatus())) {
            holder.tvStatus.setBackgroundResource(R.drawable.bg_badge_delivered);
        } else {
            holder.tvStatus.setBackgroundResource(R.drawable.bg_badge_confirmed);
        }
    }

    @Override
    public int getItemCount() {
        return complaints.size();
    }

    public void setComplaints(List<Complaint> complaints) {
        this.complaints = complaints;
        notifyDataSetChanged();
    }

    static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvSubject, tvStatus, tvUserInfo, tvOrderNumber, tvMessage, tvDate;

        ViewHolder(@NonNull View itemView) {
            super(itemView);
            tvSubject = itemView.findViewById(R.id.tvSubject);
            tvStatus = itemView.findViewById(R.id.tvStatus);
            tvUserInfo = itemView.findViewById(R.id.tvUserInfo);
            tvOrderNumber = itemView.findViewById(R.id.tvOrderNumber);
            tvMessage = itemView.findViewById(R.id.tvMessage);
            tvDate = itemView.findViewById(R.id.tvDate);
        }
    }
}
