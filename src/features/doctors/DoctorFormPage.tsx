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
  RegistrySelect,
  RequestError,
} from '../registry/RegistryComponents';
import {
  createDoctor,
  getDoctor,
  listSpecialties,
  updateDoctor,
} from '../registry/registryApi';
import { doctorSchema, type DoctorFormValues } from '../registry/registrySchemas';

const emptyValues: DoctorFormValues = {
  name: '',
  crm: '',
  email: '',
  phone: '',
  specialtyId: '',
};

export function DoctorFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [requestError, setRequestError] = useState<unknown>(null);
  const doctorQuery = useQuery({
    queryKey: ['doctors', 'detail', id],
    queryFn: () => getDoctor(id ?? ''),
    enabled: isEditing,
  });
  const specialtiesQuery = useQuery({
    queryKey: ['specialties', { page: 1, limit: 100 }],
    queryFn: () => listSpecialties({ page: 1, limit: 100 }),
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DoctorFormValues>({
    resolver: zodResolver(doctorSchema),
    defaultValues: emptyValues,
  });
  const saveMutation = useMutation({
    mutationFn: async (values: DoctorFormValues) => {
      const payload = {
        ...values,
        phone: values.phone.trim() || null,
      };
      return isEditing ? updateDoctor(id ?? '', payload) : createDoctor(payload);
    },
    onSuccess: async (doctor) => {
      await queryClient.invalidateQueries({ queryKey: ['doctors'] });
      navigate(`/medicos/${doctor.id}`, { replace: true });
    },
    onError: setRequestError,
  });

  useEffect(() => {
    if (doctorQuery.data) {
      reset({
        name: doctorQuery.data.name,
        crm: doctorQuery.data.crm,
        email: doctorQuery.data.email,
        phone: doctorQuery.data.phone ?? '',
        specialtyId: doctorQuery.data.specialtyId,
      });
    }
  }, [doctorQuery.data, reset]);

  if (specialtiesQuery.isPending || (isEditing && doctorQuery.isPending)) {
    return <LoadingState label="dados do formulário" />;
  }

  if (specialtiesQuery.isError) {
    return (
      <RequestError
        error={specialtiesQuery.error}
        fallback="Não foi possível carregar as especialidades."
      />
    );
  }

  if (isEditing && doctorQuery.isError) {
    return (
      <RequestError
        error={doctorQuery.error}
        fallback="Não foi possível carregar o médico para edição."
      />
    );
  }

  async function onSubmit(values: DoctorFormValues): Promise<void> {
    setRequestError(null);
    try {
      await saveMutation.mutateAsync(values);
    } catch (error) {
      setRequestError(error);
    }
  }

  const specialties = specialtiesQuery.data?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        description={
          isEditing
            ? 'Atualize os dados do cadastro do médico.'
            : 'Preencha os dados e selecione uma especialidade.'
        }
        title={isEditing ? 'Editar médico' : 'Cadastrar médico'}
      />
      {specialties.length === 0 ? (
        <div className="space-y-4 rounded-xl border border-status-warning/30 bg-status-warning/5 p-5">
          <p className="text-sm leading-6 text-text-primary">
            Cadastre uma especialidade antes de adicionar um médico.
          </p>
          <Link
            className="inline-flex min-h-10 items-center text-sm font-semibold text-brand-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-focus"
            to="/especialidades/novo"
          >
            Cadastrar especialidade
          </Link>
        </div>
      ) : (
        <>
          {requestError && (
            <RequestError
              error={requestError}
              fallback="Não foi possível salvar o cadastro do médico."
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
                id="doctor-name"
                label="Nome"
                registration={register('name')}
              />
              <RegistryField
                error={errors.crm?.message}
                id="doctor-crm"
                label="CRM"
                registration={register('crm')}
              />
              <RegistryField
                autoComplete="email"
                error={errors.email?.message}
                id="doctor-email"
                label="E-mail"
                registration={register('email')}
                type="email"
              />
              <RegistryField
                autoComplete="tel"
                error={errors.phone?.message}
                id="doctor-phone"
                label="Telefone (opcional)"
                registration={register('phone')}
              />
              <RegistrySelect
                error={errors.specialtyId?.message}
                id="doctor-specialty"
                label="Especialidade"
                registration={register('specialtyId')}
              >
                <option value="">Selecione uma especialidade</option>
                {specialties.map((specialty) => (
                  <option key={specialty.id} value={specialty.id}>
                    {specialty.name}
                  </option>
                ))}
              </RegistrySelect>
            </div>
            <FormActions
              isSubmitting={isSubmitting || saveMutation.isPending}
              onCancel={() => navigate(isEditing && id ? `/medicos/${id}` : '/medicos')}
              submitLabel={isEditing ? 'Salvar alterações' : 'Cadastrar médico'}
            />
          </form>
        </>
      )}
      <Link
        className="inline-flex min-h-10 items-center text-sm font-medium text-brand-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-focus"
        to="/medicos"
      >
        Voltar para médicos
      </Link>
    </div>
  );
}
