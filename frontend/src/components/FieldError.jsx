export default function FieldError({ id, message }) {
    if (!message) return null;

    return (
        <p id={id} role="alert" className="text-xs font-medium text-red-600">
            {message}
        </p>
    );
}
