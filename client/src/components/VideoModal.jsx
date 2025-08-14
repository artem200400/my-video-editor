export default function VideoModal({ video, onClose }) {
  if (!video) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.95)',
        zIndex: 9999,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()} // блокує клік по відео, щоб не закривався модал
        style={{ textAlign: 'center' }}
      >
        <video
          src={`http://localhost:5000/uploads/${video.filename}`}
          autoPlay
          loop
          muted
          playsInline
          controls={false}
          onContextMenu={(e) => e.preventDefault()}
          style={{
            maxHeight: '80vh',
            maxWidth: '90vw',
            borderRadius: '12px',
            objectFit: 'contain',
            display: 'block',
          }}
        />
        <p style={{ marginTop: '15px', color: '#fff' }}>
          {video.description}
        </p>
      </div>
    </div>
  );
}
