export default function WhatsAppIcon({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 21.5a9.5 9.5 0 1 0-8.2-4.7L2.5 21.5l4.8-1.2a9.5 9.5 0 0 0 4.7 1.2Z" />
      <path d="M9.1 8c.2-.5.4-.5.7-.5h.4c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.2-.2.3 0 .6.3.6 1 1.5 1.8 2 .3.2.5.1.6 0l.6-.6c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.2.3.4 0 .3-.1 1-.5 1.4-.4.4-1.1.7-1.8.6-1.1-.1-2.6-.8-3.9-2-1.2-1.2-1.9-2.7-2-3.8-.1-.7.2-1.4.6-1.8Z" />
    </svg>
  );
}
