package com.chartapp.chartapp.repository;

import com.chartapp.chartapp.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepo extends JpaRepository<User,Integer> {
    boolean existsByPhoneNo(String phoneNo);
    User findByPhoneNo(String phoneNo);


}
