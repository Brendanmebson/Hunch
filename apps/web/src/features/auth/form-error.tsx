export const FormError = ({ id, message }: { readonly id: string; readonly message: string | null }) => (
  <p id={id} role="alert" className="mt-2 min-h-5 text-caption font-medium text-danger">
    {message}
  </p>
);
