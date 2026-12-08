export default function DoctorPanel() {
  return (
    <section className="content-layout">
      <div className="section-heading">
        <p className="eyebrow">Clinical workspace</p>
        <h1>Doctor panel</h1>
        <p className="muted">
          Appointment status tools are ready for the next workflow step.
        </p>
      </div>
      <div className="panel doctor-placeholder">
        <div className="placeholder-icon" aria-hidden="true">
          ✓
        </div>
        <h2>Status update placeholder</h2>
        <p>
          Doctor appointment status updates are available through the
          appointment API. The panel UI can be extended with a daily queue.
        </p>
      </div>
    </section>
  );
}
