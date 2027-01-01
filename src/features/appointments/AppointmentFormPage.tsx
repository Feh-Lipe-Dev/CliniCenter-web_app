import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import {
  FormActions,
  PageHeader,
  RequestError,
  secondaryActionClass,
} from '../registry/RegistryComponents';
import { RecordSearchField } from './RecordSearchField';
import { appointmentSchema, type AppointmentFormValues } from './appointmentSchemas';
import { createAppointment } from './appointmentsApi';

const emptyValues: AppointmentFormValues = {
  doctorId: '',
  patientId: '',
  dateTime: '',
};

function getLocalDateTimeMinimum(): string {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 1);
  now.setSeconds(0, 0);
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 16);
}

export function AppointmentFormPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [requestError, setRequestError] = useState<unknown>(null);
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: emptyValues,
  });
  const scheduleMutation = useMutation({
    mutationFn: (values: AppointmentFormValues) =>
      createAppointment({
        ...values,
        dateTime: new Date(values.dateTime).toISOString(),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['appointments'] });
      navigate('/consultas?agendada=sucesso', { replace: true });
    },
    onError: setRequestError,
  });

  async function onSubmit(values: AppointmentFormValues): Promise<void> {
    setRequestError(null);
    try {
      await scheduleMutation.mutateAsync(values);
    } catch (error) {
      setRequestError(error);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        description="Escolha médico, paciente e uma data/hora futura."
        title="Agendar consulta"
      />
      {requestError !== null && (
        <RequestError
          error={requestError}
          fallback="Não foi possível agendar a consulta."
        />
      )}
      <form
        className="max-w-3xl space-y-5 rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Controller
            control={control}
            name="patientId"
            render={({ field, fieldState }) => (
              <RecordSearchField
                error={fieldState.error?.message}
                onChange={field.onChange}
                type="patient"
                value={field.value}
              />
            )}
          />
          <Controller
            control={control}
            name="doctorId"
            render={({ field, fieldState }) => (
              <RecordSearchField
                error={fieldState.error?.message}
                onChange={field.onChange}
                type="doctor"
                value={field.value}
              />
            )}
          />
          <div className="space-y-1.5 sm:col-span-2">
            <label
              className="block text-sm font-medium text-text-primary"
              htmlFor="appointment-date-time"
            >
              Data e hora
            </label>
            <input
              {...register('dateTime')}
              aria-describedby={
                errors.dateTime
                  ? 'appointment-date-time-error appointment-timezone'
                  : 'appointment-timezone'
              }
              aria-invalid={Boolean(errors.dateTime)}
              className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-brand-700/20 aria-[invalid=true]:border-status-cancelled"
              id="appointment-date-time"
              min={getLocalDateTimeMinimum()}
              type="datetime-local"
            />
            <p className="text-xs text-text-secondary" id="appointment-timezone">
              O horário será interpretado no fuso local do seu dispositivo.
            </p>
            {errors.dateTime?.message && (
              <p
                className="text-sm text-status-cancelled"
                id="appointment-date-time-error"
                role="alert"
              >
                {errors.dateTime.message}
              </p>
            )}
          </div>
        </div>
        <FormActions
          isSubmitting={isSubmitting || scheduleMutation.isPending}
          onCancel={() => navigate('/consultas')}
          submitLabel="Agendar consulta"
        />
      </form>
      <Link className={secondaryActionClass} to="/consultas">
        Voltar para consultas
      </Link>
    </div>
  );
}
