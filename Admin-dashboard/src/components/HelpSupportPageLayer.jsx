import { useState } from "react";

const HelpSupportPageLayer = () => {
  const [type, setType] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("adminToken");

    try {
      const res = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/help-support/submit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ type, description }),
        }
      );

      const result = await res.json();
      if (res.ok) {
        alert("Help request submitted!");
        setType("");
        setDescription("");
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error("Error submitting help request", error);
    }
  };

  return (
    <div className="container mt-4">
      <h4 style={{
        display: 'flex',
        justifyContent: 'center'
      }}>Help & Support</h4>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label>Enquiry Type</label>
          <select
            className="form-control"
            value={type}
            onChange={(e) => setType(e.target.value)}
            required
          >
            <option value="">Select Type</option>
            <option value="Technical Issue">Technical Issue</option>
            <option value="Billing Query">Billing Query</option>
            <option value="Feature Request">Feature Request</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="mb-3">
          <label>Description</label>
          <textarea
            className="form-control"
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <button className="btn btn-primary" type="submit">
          Submit
        </button>
      </form>
    </div>
  );
};

export default HelpSupportPageLayer;
