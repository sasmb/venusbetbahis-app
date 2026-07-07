import StaticPage from 'components/StaticPage';

export default function ContactUs() {
  return (
    <StaticPage title="Contact Us" description="Get in touch with the VenusSports team.">
      <p>We welcome feedback, corrections, and partnership enquiries.</p>
      <h2>Email</h2>
      <p>
        General enquiries: <a href="mailto:hello@venussports.live">hello@venussports.live</a>
      </p>
    </StaticPage>
  );
}
