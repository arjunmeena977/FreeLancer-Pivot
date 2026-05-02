export class Conversation {
  constructor({
    conversation_id,
    project_id,
    participant_1,
    participant_2,
    last_message,
    last_message_at,
    unread_count_p1,
    unread_count_p2,
    created_at,
    updated_at
  }) {
    this.conversation_id = conversation_id || null;
    this.project_id = project_id;
    this.participant_1 = participant_1;
    this.participant_2 = participant_2;
    this.last_message = last_message;
    this.last_message_at = last_message_at;
    this.unread_count_p1 = unread_count_p1 || 0;
    this.unread_count_p2 = unread_count_p2 || 0;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      conversation_id: this.conversation_id,
      project_id: this.project_id,
      participant_1: this.participant_1,
      participant_2: this.participant_2,
      last_message: this.last_message,
      last_message_at: this.last_message_at,
      unread_count_p1: this.unread_count_p1,
      unread_count_p2: this.unread_count_p2,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}

export class Message {
  constructor({
    message_id,
    conversation_id,
    sender_id,
    message_text,
    attachments,
    is_read,
    read_at,
    created_at,
    updated_at
  }) {
    this.message_id = message_id || null;
    this.conversation_id = conversation_id;
    this.sender_id = sender_id;
    this.message_text = message_text;
    this.attachments = attachments || [];
    this.is_read = is_read || false;
    this.read_at = read_at;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      message_id: this.message_id,
      conversation_id: this.conversation_id,
      sender_id: this.sender_id,
      message_text: this.message_text,
      attachments: this.attachments,
      is_read: this.is_read,
      read_at: this.read_at,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
