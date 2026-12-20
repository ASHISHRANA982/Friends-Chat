package com.chartapp.chartapp.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.*;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

@Entity
public class Message {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    @Column(length = 1000)
    @Size(max=1000, message = "Message cannot exceed 1000 characters")
    private String content;
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime localDateTime;
    private String senderMessageShow;
    private String receiverMessageShow;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id", nullable = false)
    private User sender;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "receiver_id", nullable = false)
    private User receiver;

    public  Message(){super();}

    public Message(int id, String content, LocalDateTime localDateTime, User sender,User receiver) {
        this.id = id;
        this.content = content;
        this.localDateTime = localDateTime;
        this.sender = sender;
        this.receiver=receiver;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public LocalDateTime getLocalDateTime() {
        return localDateTime;
    }

    public void setLocalDateTime(LocalDateTime localDateTime) {
        this.localDateTime = localDateTime;
    }

    public String getSenderMessageShow() {
        return senderMessageShow;
    }

    public void setSenderMessageShow(String senderMessageShow) {
        this.senderMessageShow = senderMessageShow;
    }

    public String getReceiverMessageShow() {
        return receiverMessageShow;
    }

    public void setReceiverMessageShow(String receiverMessageShow) {
        this.receiverMessageShow = receiverMessageShow;
    }

    public User getSender() {
        return sender;
    }

    public void setSender(User sender) {
        this.sender = sender;
    }

    public User getReceiver() {
        return receiver;
    }

    public void setReceiver(User receiver) {
        this.receiver = receiver;
    }
}
