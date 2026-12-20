package com.chartapp.chartapp.dto.websocket;

public class MessageDeleteEvent {

    private int messageId;

    public MessageDeleteEvent(int messageId) {
        this.messageId = messageId;
    }

    public int getMessageId() {
        return messageId;
    }

    public void setMessageId(int messageId) {
        this.messageId = messageId;
    }
}
