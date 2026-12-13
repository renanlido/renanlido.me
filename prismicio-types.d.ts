import type * as prismic from '@prismicio/client';

type Simplify<T> = { [KeyType in keyof T]: T[KeyType] };

type PickContentRelationshipFieldData<
  TRelationship extends
    | prismic.CustomTypeModelFetchCustomTypeLevel1
    | prismic.CustomTypeModelFetchCustomTypeLevel2
    | prismic.CustomTypeModelFetchGroupLevel1
    | prismic.CustomTypeModelFetchGroupLevel2,
  TData extends Record<
    string,
    | prismic.AnyRegularField
    | prismic.GroupField
    | prismic.NestedGroupField
    | prismic.SliceZone
  >,
  TLang extends string,
> = {
  [
    TSubRelationship in Extract<
      TRelationship['fields'][number],
      prismic.CustomTypeModelFetchContentRelationshipLevel1
    > as TSubRelationship['id']
  ]: ContentRelationshipFieldWithData<TSubRelationship['customtypes'], TLang>;
} & {
  [
    TGroup in Extract<
      TRelationship['fields'][number],
      | prismic.CustomTypeModelFetchGroupLevel1
      | prismic.CustomTypeModelFetchGroupLevel2
    > as TGroup['id']
  ]: TData[TGroup['id']] extends prismic.GroupField<infer TGroupData>
    ? prismic.GroupField<
        PickContentRelationshipFieldData<TGroup, TGroupData, TLang>
      >
    : never;
} & {
  [
    TFieldKey in Extract<TRelationship['fields'][number], string>
  ]: TFieldKey extends keyof TData ? TData[TFieldKey] : never;
};

type ContentRelationshipFieldWithData<
  TCustomType extends
    | readonly (prismic.CustomTypeModelFetchCustomTypeLevel1 | string)[]
    | readonly (prismic.CustomTypeModelFetchCustomTypeLevel2 | string)[],
  TLang extends string = string,
> = {
  [
    ID in Exclude<TCustomType[number], string>['id']
  ]: prismic.ContentRelationshipField<
    ID,
    TLang,
    PickContentRelationshipFieldData<
      Extract<TCustomType[number], { id: ID }>,
      Extract<prismic.Content.AllDocumentTypes, { type: ID }>['data'],
      TLang
    >
  >;
}[Exclude<TCustomType[number], string>['id']];

export interface ArticleDocumentDataBlocksItem {
  kind: prismic.SelectField<
    'p' | 'h2' | 'quote' | 'bullet' | 'code' | 'signal'
  >;

  pt: prismic.KeyTextField;

  en: prismic.KeyTextField;

  code: prismic.KeyTextField;

  lang: prismic.KeyTextField;
}

export interface ArticleDocumentDataReferencesItem {
  label: prismic.KeyTextField;

  href: prismic.KeyTextField;
}

interface ArticleDocumentData {
  title_pt: prismic.KeyTextField;

  title_en: prismic.KeyTextField;

  description_pt: prismic.KeyTextField;

  description_en: prismic.KeyTextField;

  date: prismic.DateField;

  minutes: prismic.NumberField;

  image: prismic.KeyTextField;

  product: prismic.KeyTextField;

  blocks: prismic.GroupField<Simplify<ArticleDocumentDataBlocksItem>>;

  references: prismic.GroupField<Simplify<ArticleDocumentDataReferencesItem>>;
  linkedin: prismic.KeyTextField;
}

export type ArticleDocument<Lang extends string = string> =
  prismic.PrismicDocumentWithUID<
    Simplify<ArticleDocumentData>,
    'article',
    Lang
  >;

export type AllDocumentTypes = ArticleDocument;

declare module '@prismicio/client' {
  interface CreateClient {
    (
      repositoryNameOrEndpoint: string,
      options?: prismic.ClientConfig,
    ): prismic.Client<AllDocumentTypes>;
  }

  interface CreateWriteClient {
    (
      repositoryNameOrEndpoint: string,
      options: prismic.WriteClientConfig,
    ): prismic.WriteClient<AllDocumentTypes>;
  }

  interface CreateMigration {
    (): prismic.Migration<AllDocumentTypes>;
  }

  namespace Content {
    export type {
      ArticleDocument,
      ArticleDocumentData,
      ArticleDocumentDataBlocksItem,
      ArticleDocumentDataReferencesItem,
      AllDocumentTypes,
    };
  }
}
