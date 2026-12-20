import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MdBlock, MdCheckCircleOutline } from 'react-icons/md';
import { toast } from 'sonner';

import {
  updateAccountBlockConnected,
  clearBlockAndConnected
} from '../../api-calls/user/friendsSlice';

import { clearConversation } from '../../api-calls/chart/messageSlice';
import { toastStyles } from '../common/toastStyles';
import './style/deleteAllChat.css';

export default function BlockUser({
  selectedContact,
  setSelectedContact,
  onClose
}) {
  const dispatch = useDispatch();

  const { blockAndConnectedLoading, blockAndconnectedStatusError } = useSelector(
    (state) => state.friendsSlice
  );

  const isBlocking = selectedContact?.status === "CONNECTED";
  const friendName = selectedContact?.contactName || selectedContact?.name || "this user";

  const handleStatus = async () => {
    const newStatus = isBlocking ? "BLOCKED" : "CONNECTED";

    try {
      await dispatch(
        updateAccountBlockConnected({
          friendId: selectedContact.Fid,
          status: newStatus
        })
      ).unwrap();

      setSelectedContact((prev) => ({
        ...prev,
        status: newStatus
      }));

      if (newStatus === "BLOCKED") {
        dispatch(clearConversation());
      }

      toast.success(
        newStatus === "BLOCKED"
          ? "User blocked successfully"
          : "User unblocked successfully",
        { style: toastStyles.success }
      );

      onClose();
    } catch (error) {
      toast.error("Failed to update status", {
        style: toastStyles.error
      });
    }
  };

  useEffect(() => {
    if (blockAndconnectedStatusError) {
      if (blockAndconnectedStatusError.errors) {
        Object.values(blockAndconnectedStatusError.errors).forEach((message) => {
          toast.error(message, {
            style: toastStyles.error
          });
        });
      } else {
        toast.error(
          blockAndconnectedStatusError.message || "Failed To Update Status",
          { style: toastStyles.error }
        );
      }

      dispatch(clearBlockAndConnected());
    }
  }, [blockAndconnectedStatusError, dispatch]);

  return (
    <div className="popupOverlay" onClick={onClose}>
      <main className="deleteMessagePopup" onClick={(e) => e.stopPropagation()}>
        <div className="popupHandle"></div>

        <div
          className="popupIconCircle"
          style={
            !isBlocking
              ? { backgroundColor: "rgba(16, 185, 129, 0.2)", color: "#34D399" }
              : undefined
          }
        >
          {isBlocking ? <MdBlock size={24} /> : <MdCheckCircleOutline size={24} />}
        </div>

        <h3>{isBlocking ? `Block ${friendName}?` : `Unblock ${friendName}?`}</h3>
        <p>
          {isBlocking
            ? "Blocked contacts will no longer be able to send you messages."
            : "You will be able to send and receive messages with this contact again."}
        </p>

        <div className="popupButtons">
          <button
            className="popupBtn-2"
            style={!isBlocking ? { backgroundColor: "#059669" } : undefined}
            onClick={handleStatus}
            disabled={blockAndConnectedLoading}
          >
            {blockAndConnectedLoading
              ? isBlocking
                ? "Blocking..."
                : "Unblocking..."
              : isBlocking
              ? "Block"
              : "Unblock"}
          </button>
          <button
            className="popupBtn-1"
            onClick={onClose}
            disabled={blockAndConnectedLoading}
          >
            Cancel
          </button>
        </div>
      </main>
    </div>
  );
}
