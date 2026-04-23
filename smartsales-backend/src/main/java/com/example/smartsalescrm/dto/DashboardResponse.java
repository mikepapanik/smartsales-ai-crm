package com.example.smartsalescrm.dto;

public class DashboardResponse {

    private long totalLeads;
    private long totalTasks;
    private long completedTasks;
    private long pendingTasks;
    private long wonLeads;
    private long lostLeads;
    private long newLeads;

    public DashboardResponse() {
    }

    public DashboardResponse(long totalLeads, long totalTasks, long completedTasks, long pendingTasks,
                             long wonLeads, long lostLeads, long newLeads) {
        this.totalLeads = totalLeads;
        this.totalTasks = totalTasks;
        this.completedTasks = completedTasks;
        this.pendingTasks = pendingTasks;
        this.wonLeads = wonLeads;
        this.lostLeads = lostLeads;
        this.newLeads = newLeads;
    }

    public long getTotalLeads() {
        return totalLeads;
    }

    public void setTotalLeads(long totalLeads) {
        this.totalLeads = totalLeads;
    }

    public long getTotalTasks() {
        return totalTasks;
    }

    public void setTotalTasks(long totalTasks) {
        this.totalTasks = totalTasks;
    }

    public long getCompletedTasks() {
        return completedTasks;
    }

    public void setCompletedTasks(long completedTasks) {
        this.completedTasks = completedTasks;
    }

    public long getPendingTasks() {
        return pendingTasks;
    }

    public void setPendingTasks(long pendingTasks) {
        this.pendingTasks = pendingTasks;
    }

    public long getWonLeads() {
        return wonLeads;
    }

    public void setWonLeads(long wonLeads) {
        this.wonLeads = wonLeads;
    }

    public long getLostLeads() {
        return lostLeads;
    }

    public void setLostLeads(long lostLeads) {
        this.lostLeads = lostLeads;
    }

    public long getNewLeads() {
        return newLeads;
    }

    public void setNewLeads(long newLeads) {
        this.newLeads = newLeads;
    }
}