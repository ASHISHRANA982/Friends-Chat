package com.chartapp.chartapp.repository;

import com.chartapp.chartapp.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepo extends JpaRepository<Message, Integer> {


    @Query("""
        SELECT m
        FROM Message m
        WHERE
        (
            (m.sender.id = :userId AND m.receiver.id = :friendId AND m.senderMessageShow = 'ENABLED')
            OR
            (m.sender.id = :friendId AND m.receiver.id = :userId AND m.receiverMessageShow = 'ENABLED')
        )
        ORDER BY m.localDateTime ASC
        """)
    List<Message> getConversation(
            @Param("userId") int userId,
            @Param("friendId") int friendId);


    @Modifying
    @Query("""
    UPDATE Message m
    SET
        m.senderMessageShow = CASE
            WHEN m.sender.id = :userId THEN 'DISABLED'
            ELSE m.senderMessageShow
        END,
        m.receiverMessageShow = CASE
            WHEN m.receiver.id = :userId THEN 'DISABLED'
            ELSE m.receiverMessageShow
        END
    WHERE
        (m.sender.id = :userId AND m.receiver.id = :friendId)
        OR
        (m.sender.id = :friendId AND m.receiver.id = :userId)
    """)
    void deleteAllMessages(
            @Param("userId") int userId,
            @Param("friendId") int friendId
    );

    @Modifying(clearAutomatically = true)
    @Query("""
    UPDATE Message m
    SET m.senderMessageShow = 'DISABLED'
    WHERE m.id = :messageId
      AND m.sender.id = :userId
    """)
    void deleteMessageForSender(
            @Param("messageId") int messageId,
            @Param("userId") int userId
    );

    @Modifying(clearAutomatically = true)
    @Query("""
    UPDATE Message m
    SET m.receiverMessageShow = 'DISABLED'
    WHERE m.id = :messageId
      AND m.receiver.id = :userId
    """)
    void deleteMessageForReceiver(
            @Param("messageId") int messageId,
            @Param("userId") int userId
    );


}
