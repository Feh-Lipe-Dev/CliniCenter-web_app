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
  RegistryTextarea,
  RequestError,
} from '../registry/RegistryComponents';
import {
  createSpecialty,
  getSpecialty,
  updateSpecialty,
} from '../registry/registryApi';
import { specialtySchema, type SpecialtyFormValues } from '../registry/registrySchemas';

const emptyValues: SpecialtyFormValues = {
  name: '',
  description: '',
};

export function SpecialtyFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [requestError, setRequestError] = useState<unknown>(null);
  const specialtyQuery = useQuery({
    queryKey: ['specialties', 'detail', id],
    queryFn: () => getSpecialty(id ?? ''),
    enabled: isEditing,
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SpecialtyFormValues>({
    resolver: zodResolver(specialtySchema),
    defaultValues: emptyValues,
  });
  const saveMutation = useMutation({
    mutationFn: async (values: SpecialtyFormValues) => {
      const payload = {
        ...values,
        description: values.description.trim() || null,
      };
      return isEditing ? updateSpecialty(id ?? '', payload) : createSpecialty(payload);
    },
    onSuccess: async (specialty) => {
      await queryClient.invalidateQueries({ queryKey: ['specialties'] });
      navigate(`/especialidades/${specialty.id}`, { replace: true });
    },
    onError: setRequestError,
  });

  useEffect(() => {
    if (specialtyQuery.data) {
      reset({
        name: specialtyQuery.data.name,
        description: specialtyQuery.data.description ?? '',
      });
    }
  }, [specialtyQuery.data, reset]);

  if (isEditing && specialtyQuery.isPending) {
    return <LoadingState label="dados da especialidade" />;
  }

  if (isEditing && specialtyQuery.isError) {
    return (
      <RequestError
        error={specialtyQuery.error}
        fallback="Não foi possível carregar a especialidade para edição."
      />
    );
  }

  async function onSubmit(values: SpecialtyFormValues): Promise<void> {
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
            ? 'Atualize os dados da especialidade.'
            : 'Preencha os dados para cadastrar uma especialidade.'
        }
        title={isEditing ? 'Editar especialidade' : 'Cadastrar especialidade'}
      />
      {requestError !== null && (
        <RequestError
          error={requestError}
          fallback="Não foi possível salvar a especialidade."
        />
      )}
      <form
        className="max-w-3xl space-y-5 rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
      >
        <RegistryField
          error={errors.name?.message}
          id="specialty-name"
          label="Nome"
          registration={register('name')}
        />
        <RegistryTextarea
          error={errors.description?.message}
          id="specialty-description"
          label="Descrição (opcional)"
          registration={register('description')}
        />
        <FormActions
          isSubmitting={isSubmitting || saveMutation.isPending}
          onCancel={() =>
            navigate(isEditing && id ? `/especialidades/${id}` : '/especialidades')
          }
          submitLabel={isEditing ? 'Salvar alterações' : 'Cadastrar especialidade'}
        />
      </form>
      <Link
        className="inline-flex min-h-10 items-center text-sm font-medium text-brand-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-focus"
        to="/especialidades"
      >
        Voltar para especialidades
      </Link>
    </div>
  );
}
