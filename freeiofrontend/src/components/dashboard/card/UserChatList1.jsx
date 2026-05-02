export default function UserChatList1({ data }) {
  const name = data?.name || "Unknown User";
  const preview = data?.title || "No messages yet";
  const avatar =
    data?.img ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=48&background=1d78d3&color=fff&bold=true`;
  const timeText = data?.timeText || data?.time || "";
  const unreadCount = Number(data?.unreadCount || 0);

  return (
    <>
      <div className="d-flex align-items-center position-relative">
        <img
          className="img-fluid float-start rounded-circle mr10"
          src={avatar}
          alt={name}
          style={{ width: 44, height: 44, objectFit: "cover" }}
        />
        <div className="d-sm-flex justify-content-between align-items-start w-100">
          <div className="d-inline-block flex-grow-1">
            <div className="fz15 fw500 dark-color ff-heading mb-0">
              {name}
            </div>
            <p className="preview mb-0 text-truncate" style={{ maxWidth: 230 }}>
              {preview}
            </p>
          </div>
          <div className="iul_notific">
            <small>{timeText}</small>
            {unreadCount > 0 && <div className="m_notif notify">{unreadCount}</div>}
          </div>
        </div>
      </div>
    </>
  );
}
