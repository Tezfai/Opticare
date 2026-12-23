import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface AppointmentConfirmationEmailProps {
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  appointmentType: string;
  duration: string;
  price?: string;
  rescheduled: boolean;
}

function AppointmentConfirmationEmail({
  doctorName,
  appointmentDate,
  appointmentTime,
  appointmentType,
  duration,
  price,
  rescheduled,
}: AppointmentConfirmationEmailProps) {
  const heading = rescheduled ? "Appointment rescheduled" : "Appointment confirmed";
  return (
    <Html>
      <Head />
      <Preview>{heading}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={logoContainer}>
            <Text style={logoText}>Opticare</Text>
          </Section>

          <Heading style={h1}>{heading}</Heading>

          <Text style={text}>Hi there,</Text>

          <Text style={text}>
            {rescheduled
              ? "Your appointment has moved. Please update any calendar reminders to the new date and time below."
              : "We’ve booked your visit at Opticare Center."}
          </Text>

          <Section style={appointmentDetails}>
            <Text style={detailLabel}>Doctor</Text>
            <Text style={detailValue}>{doctorName}</Text>

            <Text style={detailLabel}>Appointment Type</Text>
            <Text style={detailValue}>{appointmentType}</Text>

            <Text style={detailLabel}>Date</Text>
            <Text style={detailValue}>{appointmentDate}</Text>

            <Text style={detailLabel}>Time</Text>
            <Text style={detailValue}>{appointmentTime}</Text>

            <Text style={detailLabel}>Duration</Text>
            <Text style={detailValue}>{duration}</Text>

            {price && (
              <>
                <Text style={detailLabel}>Cost</Text>
                <Text style={detailValue}>{price}</Text>
              </>
            )}

            <Text style={detailLabel}>Location</Text>
            <Text style={detailValue}>Opticare Center</Text>
          </Section>

          <Text style={text}>
            Please arrive 15 minutes early. You can reschedule or cancel from your dashboard at
            least 24 hours before your visit. For later changes, contact your provider.
          </Text>

          {process.env.NEXT_PUBLIC_APP_URL && (
            <Section style={buttonContainer}>
              <Link style={button} href={`${process.env.NEXT_PUBLIC_APP_URL}/dashboard#visits`}>
                View my appointments
              </Link>
            </Section>
          )}

          <Text style={footer}>
            Best regards,
            <br />
            The Opticare Team
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default AppointmentConfirmationEmail;

const main = {
  backgroundColor: "#ffffff",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: "0 auto",
  padding: "20px 0 48px",
  maxWidth: "560px",
};

const logoContainer = {
  textAlign: "center" as const,
  marginBottom: "32px",
};

const logoText = {
  fontSize: "20px",
  fontWeight: "bold",
  color: "#6836e9",
  margin: "0",
  display: "inline",
  marginLeft: "12px",
};

const h1 = {
  color: "#1f2937",
  fontSize: "24px",
  fontWeight: "bold",
  textAlign: "center" as const,
  margin: "30px 0",
};

const text = {
  color: "#374151",
  fontSize: "16px",
  lineHeight: "26px",
  margin: "16px 0",
};

const appointmentDetails = {
  backgroundColor: "#f9fafb",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  padding: "24px",
  margin: "24px 0",
};

const detailLabel = {
  color: "#6b7280",
  fontSize: "14px",
  fontWeight: "500",
  margin: "8px 0 4px 0",
};

const detailValue = {
  color: "#1f2937",
  fontSize: "16px",
  fontWeight: "600",
  margin: "0 0 16px 0",
};

const buttonContainer = {
  textAlign: "center" as const,
  margin: "32px 0",
};

const button = {
  backgroundColor: "#6836e9",
  borderRadius: "6px",
  color: "#ffffff",
  fontSize: "16px",
  fontWeight: "600",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
  padding: "12px 24px",
};

const footer = {
  color: "#374151",
  fontSize: "16px",
  lineHeight: "26px",
  margin: "32px 0 16px 0",
};
