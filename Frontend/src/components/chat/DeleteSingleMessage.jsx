import React from 'react';
import './style/deleteSingleMessage.css';
import { deleteMessage } from '../../services/WebSocketConfig/connectWebSocket';

const DeleteSingleMessage = ({ message,  onClose}) => {

  if (!message) return null;

  const handleYes = () => {

    const success = deleteMessage(
      message.receiverId,
      message.id ?? message.messageId
    );

    if (success) {
      onClose();
    }
  };

  return (
    <div className="yesNoBackdrop" onClick={onClose}>
      <div
        className="yesNoBox"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="yesNoQuestion">
          Delete this message?
        </p>

        <div className="yesNoButtons">
          <button
            type="button"
            className="yesBtn"
            onClick={handleYes}
          >
            Yes
          </button>

          <button
            type="button"
            className="noBtn"
            onClick={onClose}
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteSingleMessage;
