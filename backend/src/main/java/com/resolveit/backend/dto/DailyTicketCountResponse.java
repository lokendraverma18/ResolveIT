package com.resolveit.backend.dto;

public class DailyTicketCountResponse {

    private String date;
    private long count;

    public DailyTicketCountResponse(){
    }

    public DailyTicketCountResponse(
            String date,
            long count){
        this.date = date;
        this.count = count;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public long getCount() {
        return count;
    }

    public void setCount(long count) {
        this.count = count;
    }
}
