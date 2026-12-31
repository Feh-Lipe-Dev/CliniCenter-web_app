import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router';
import {
  FormActions,
  LoadingState,
  PageHeader,
  RegistryField,
  RequestError,
} from '../registry/RegistryComponents';
import { createPatient, getPatient, updatePatient } from '../registry/registryApi';
import { patientSchema, type PatientFormValues } from '../registry/registrySchemas';
import { formatCpf } from '../registry/formatters';

const emptyValues: PatientFormValues = {
  name: '',
  cpf: '',
  birthDate: '',
  email: '',
  phone: '',
};

export function PatientFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [requestError, setRequestError] = useState<unknown>(null);
  const patientQuery = useQuery({
    queryKey: ['patients', 'detail', id],
    queryFn: () => getPatient(id ?? ''),
    enabled: isEditing,
  });
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(patientSchema),
    defaultValues: emptyValues,
  });
  const saveMutation = useMutation({
    mutationFn: async (values: PatientFormValues) => {
      const payload = {
        ...values,
        cpf: values.cpf.replace(/\D/g, ''),
        phone: values.phone.trim() || null,
      };
      return isEditing ? updatePatient(id ?? '', payload) : createPatient(payload);
    },
    onSuccess: async (patient) => {
      await queryClient.invalidateQueries({ queryKey: ['patients'] });
      navigate(`/pacientes/${patient.id}`, { replace: true });
    },
    onError: setRequestError,
  });

  useEffect(() => {
    if (patientQuery.data) {
      reset({
        name: patientQuery.data.name,
        cpf: formatCpf(patientQuery.data.cpf),
        birthDate: patientQuery.data.birthDate.slice(0, 10),
        email: patientQuery.data.email,
        phone: patientQuery.data.phone ?? '',
      });
    }
  }, [patientQuery.data, reset]);

  if (isEditing && patientQuery.isPending) {
    return <LoadingState label="dados do paciente" />;
  }

  if (isEditing && patientQuery.isError) {
    return (
      <RequestError
        error={patientQuery.error}
        fallback="Não foi possível carregar o paciente para edição."
      />
    );
  }

  async function onSubmit(values: PatientFormValues): Promise<void> {
    setRequestError(null);
    try {
      await saveMutation.mutateAsync(values);
    } catch (error) {
      setRequestError(error);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        description={
          isEditing
            ? 'Atualize os dados do cadastro.'
            : 'Preencha os dados para cadastrar um paciente.'
        }
        title={isEditing ? 'Editar paciente' : 'Cadastrar paciente'}
      />
      {requestError !== null && (
        <RequestError
          error={requestError}
          fallback="Não foi possível salvar o cadastro."
        />
      )}
      <form
        className="max-w-3xl space-y-5 rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <RegistryField
            autoComplete="name"
            error={errors.name?.message}
            id="patient-name"
            label="Nome"
            registration={register('name')}
          />
          <RegistryField
            error={errors.cpf?.message}
            id="patient-cpf"
            inputMode="numeric"
            label="CPF"
            maxLength={14}
            registration={{
              ...register('cpf'),
              onChange: (event) =>
                Promise.resolve(
                  setValue('cpf', formatCpf(event.target.value), {
                    shouldDirty: true,
                    shouldValidate: true,
                  }),
                ),
            }}
          />
          <RegistryField
            error={errors.birthDate?.message}
            id="patient-birth-date"
            label="Data de nascimento"
            registration={register('birthDate')}
            type="date"
          />
          <RegistryField
            autoComplete="email"
            error={errors.email?.message}
            id="patient-email"
            label="E-mail"
            registration={register('email')}
            type="email"
          />
          <RegistryField
            autoComplete="tel"
            error={errors.phone?.message}
            id="patient-phone"
            label="Telefone (opcional)"
            registration={register('phone')}
          />
        </div>
        <FormActions
          isSubmitting={isSubmitting || saveMutation.isPending}
          onCancel={() => navigate(isEditing && id ? `/pacientes/${id}` : '/pacientes')}
          submitLabel={isEditing ? 'Salvar alterações' : 'Cadastrar paciente'}
        />
      </form>
      <Link
        className="inline-flex min-h-10 items-center text-sm font-medium text-brand-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-focus"
        to="/pacientes"
      >
        Voltar para pacientes
      </Link>
    </div>
  );
}
