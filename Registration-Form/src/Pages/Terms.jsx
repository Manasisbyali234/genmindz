import "./Terms.css"; // Adjust path based on your file structure

const Terms = () => {
  return (
    <div className="terms-wrapper">
      <div className="terms-container">
        <h1 className="terms-title">Terms & Conditions</h1>

        <section className="terms-section">
          <div>
            <h2 className="terms-heading">1. Introduction</h2>
            <p className="terms-paragraph">
              These Terms & Conditions govern your use of our Visitor Management
              System (&quot;VMS&quot;). By using the system, you agree to comply
              with these terms.
            </p>
          </div>

          <div>
            <h2 className="terms-heading">2. User Responsibilities</h2>
            <ul className="terms-list">
              <li>
                You must provide accurate and truthful information when
                registering as a visitor.
              </li>
              <li>
                You are responsible for complying with all security protocols
                and policies set by the facility.
              </li>
              <li>
                Unauthorized access or misuse of the system may lead to legal
                action.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="terms-heading">3. System Access & Restrictions</h2>
            <ul className="terms-list">
              <li>
                The VMS is provided &quot;as is&quot; without warranties of any
                kind.
              </li>
              <li>
                You may not attempt to hack, modify, or disrupt system
                functionality.
              </li>
              <li>The system is intended for lawful use only.</li>
            </ul>
          </div>

          <div>
            <h2 className="terms-heading">4. Data Collection & Privacy</h2>
            <ul className="terms-list">
              <li>
                Personal information collected through the VMS is subject to our
                Privacy Policy.
              </li>
              <li>
                By using the system, you consent to data collection and
                processing for security purposes.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="terms-heading">5. Limitation of Liability</h2>
            <ul className="terms-list">
              <li>
                The Company is not responsible for any loss, damage, or
                unauthorized access resulting from system use.
              </li>
              <li>
                The Company reserves the right to suspend or terminate access if
                misuse is detected.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="terms-heading">6. Amendments</h2>
            <p className="terms-paragraph">
              We reserve the right to update these terms at any time. Users will
              be notified of significant changes.
            </p>
          </div>

          {/* <div>
            <h2 className="terms-heading">7. Governing Law</h2>
            <p className="terms-paragraph">
              These terms are governed by the laws of [Insert Jurisdiction]. Any
              disputes will be resolved in the courts of [Insert Location].
            </p>
          </div> */}

          <div>
            <h2 className="terms-heading">7. Contact Us</h2>
            <p className="terms-paragraph">
              For inquiries regarding these Terms & Conditions, contact us at:{" "}
              <a
                href="mailto:contact@genmindz.net"
                className="text-blue-600 underline"
              >
                contact@genmindz.net
              </a>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Terms;
