import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MdDeleteOutline } from 'react-icons/md';
import { deleteAllMessages } from './../../api-calls/chart/messageSlice';
import './style/deleteAllChat.css';

const DeleteAllChat = ({ friendId, friendName = 'this user', onClose }) => {
  const dispatch = useDispatch();
  const { deleteAllLoading } = useSelector((state) => state.messageSlice);

  const handleDelete = () => {
    dispatch(deleteAllMessages(friendId));
    onClose();
  };

  return (
    <div className='popupOverlay' onClick={onClose}>
      <main className='deleteMessagePopup' onClick={(e) => e.stopPropagation()}>
        <div className='popupHandle'></div>
        <div className='popupIconCircle'>
          <MdDeleteOutline size={24} />
        </div>
        <h3>Clear this chat?</h3>
        <p>
          All messages in your chat with {friendName} will be permanently deleted. This cannot be undone.
        </p>

        <div className='popupButtons'>
          <button
            className='popupBtn-2'
            onClick={handleDelete}
            disabled={deleteAllLoading}
          >
            {deleteAllLoading ? 'Deleting...' : 'Delete all messages'}
          </button>
          <button
            className='popupBtn-1'
            onClick={onClose}
            disabled={deleteAllLoading}
          >
            Cancel
          </button>
        </div>
      </main>
    </div>
  );
};

export default DeleteAllChat;
