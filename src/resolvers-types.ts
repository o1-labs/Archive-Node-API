import { BlockStatusFilter } from './blockchain/types.js';
import {
  GraphQLResolveInfo,
  GraphQLScalarType,
  GraphQLScalarTypeConfig,
} from 'graphql';
import { GraphQLContext } from './context.js';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T,
> = { [_ in K]?: never };
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never;
    };
export type EnumResolverSignature<T, AllowedValues = any> = {
  [key in keyof T]?: AllowedValues;
};
export type RequireFields<T, K extends keyof T> = Omit<T, K> & {
  [P in K]-?: NonNullable<T[P]>;
};
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  DateTime: { input: string; output: string };
};

export type ActionData = {
  __typename?: 'ActionData';
  accountUpdateId: Scalars['String']['output'];
  data: Array<Scalars['String']['output']>;
  transactionInfo?: Maybe<TransactionInfo>;
};

/**
 * Filter actions from a specific account
 *
 * **WARNING**: The graphQL schema server will limit the block scan range to a fixed number of blocks.  The default is 10,000 blocks, but can be changed by the host.
 * It is the responsibility of the client to use a block range that is within the limit, which will guarantee that all actions are eventually returned.  It is possible to get a partial result if you do not specify both a `from` and a `to` parameter.
 */
export type ActionFilterOptionsInput = {
  address: Scalars['String']['input'];
  /** Filter for actions that happened before this action state, inclusive */
  endActionState?: InputMaybe<Scalars['String']['input']>;
  /** Mina block height to filter actions from, inclusive */
  from?: InputMaybe<Scalars['Int']['input']>;
  /** Filter for actions that happened after this action state, inclusive */
  fromActionState?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<BlockStatusFilter>;
  /** Mina block height to filter actions to, exclusive */
  to?: InputMaybe<Scalars['Int']['input']>;
  tokenId?: InputMaybe<Scalars['String']['input']>;
};

export type ActionOutput = {
  __typename?: 'ActionOutput';
  actionData?: Maybe<Array<ActionData>>;
  actionState: ActionStates;
  blockInfo?: Maybe<BlockInfo>;
  transactionInfo?: Maybe<TransactionInfo>;
};

export type ActionStates = {
  __typename?: 'ActionStates';
  actionStateFive?: Maybe<Scalars['String']['output']>;
  actionStateFour?: Maybe<Scalars['String']['output']>;
  actionStateOne?: Maybe<Scalars['String']['output']>;
  actionStateThree?: Maybe<Scalars['String']['output']>;
  actionStateTwo?: Maybe<Scalars['String']['output']>;
};

export type Block = {
  __typename?: 'Block';
  blockHeight: Scalars['Int']['output'];
  creator: Scalars['String']['output'];
  dateTime: Scalars['DateTime']['output'];
  parentHash: Scalars['String']['output'];
  stateHash: Scalars['String']['output'];
  transactions: BlockTransactions;
};

export type BlockInfo = {
  __typename?: 'BlockInfo';
  chainStatus: Scalars['String']['output'];
  distanceFromMaxBlockHeight: Scalars['Int']['output'];
  globalSlotSinceGenesis: Scalars['Int']['output'];
  globalSlotSinceHardfork: Scalars['Int']['output'];
  height: Scalars['Int']['output'];
  ledgerHash: Scalars['String']['output'];
  parentHash: Scalars['String']['output'];
  stateHash: Scalars['String']['output'];
  timestamp: Scalars['String']['output'];
};

/** Filter for blocks by date range, canonical status, and other criteria */
export type BlockQueryInput = {
  /** Filter blocks from this height, inclusive */
  blockHeight_gte?: InputMaybe<Scalars['Int']['input']>;
  /** Filter blocks to this height, exclusive */
  blockHeight_lt?: InputMaybe<Scalars['Int']['input']>;
  /** Filter for canonical (finalized) blocks only */
  canonical?: InputMaybe<Scalars['Boolean']['input']>;
  /** Filter blocks from this date/time, inclusive */
  dateTime_gte?: InputMaybe<Scalars['DateTime']['input']>;
  /** Filter blocks to this date/time, exclusive */
  dateTime_lt?: InputMaybe<Scalars['DateTime']['input']>;
  /** Filter for blocks in best chain only */
  inBestChain?: InputMaybe<Scalars['Boolean']['input']>;
};

export enum BlockSortByInput {
  BlockheightAsc = 'BLOCKHEIGHT_ASC',
  BlockheightDesc = 'BLOCKHEIGHT_DESC',
}

export { BlockStatusFilter };

export type BlockTransactions = {
  __typename?: 'BlockTransactions';
  coinbase: Scalars['String']['output'];
  feeTransfer: Array<FeeTransfer>;
  userCommands: Array<UserCommand>;
  zkappCommands: Array<ZkAppCommand>;
};

export type EventData = {
  __typename?: 'EventData';
  accountUpdateId: Scalars['String']['output'];
  data: Array<Scalars['String']['output']>;
  transactionInfo?: Maybe<TransactionInfo>;
};

/**
 * Filter events from a specific account
 *
 * **WARNING**: The graphQL schema server will limit the block scan range to a fixed number of blocks.  The default is 10,000 blocks, but can be changed by the host.
 * It is the responsibility of the client to use a block range that is within the limit, which will guarantee that all events are eventually returned.  It is possible to get a partial result if you do not specify both a `from` and a `to` parameter.
 */
export type EventFilterOptionsInput = {
  address: Scalars['String']['input'];
  /** Mina block height to filter events from, inclusive */
  from?: InputMaybe<Scalars['Int']['input']>;
  status?: InputMaybe<BlockStatusFilter>;
  /** Mina block height to filter events to, exclusive */
  to?: InputMaybe<Scalars['Int']['input']>;
  tokenId?: InputMaybe<Scalars['String']['input']>;
};

export type EventOutput = {
  __typename?: 'EventOutput';
  blockInfo?: Maybe<BlockInfo>;
  eventData?: Maybe<Array<EventData>>;
};

export type FeeTransfer = {
  __typename?: 'FeeTransfer';
  fee: Scalars['String']['output'];
  recipient: Scalars['String']['output'];
  type: Scalars['String']['output'];
};

export type MaxBlockHeightInfo = {
  __typename?: 'MaxBlockHeightInfo';
  canonicalMaxBlockHeight: Scalars['Int']['output'];
  pendingMaxBlockHeight: Scalars['Int']['output'];
};

/** Metadata about the network */
export type NetworkStateOutput = {
  __typename?: 'NetworkStateOutput';
  /** Returns the latest pending and canonical block heights that are synced by the archive node.  If the archive node is not fully synced, the pending block height will be lower than the actual network state.  Wait some time for the archive node to get back in sync. */
  maxBlockHeight?: Maybe<MaxBlockHeightInfo>;
};

export type Query = {
  __typename?: 'Query';
  actions: Array<ActionOutput>;
  blocks: Array<Block>;
  events: Array<EventOutput>;
  networkState: NetworkStateOutput;
  /**
   * The `MAJOR.MINOR` version of this schema.
   *
   * Clients compare it with the schema version they were built against: an equal
   * major means the contract they code against still holds, and a higher minor
   * means this server has additive changes they may not know about yet.
   *
   * Always available, even when `ENABLED_QUERIES` restricts which data queries
   * this server exposes — a compatibility check that can itself be switched off
   * is of no use to a client.
   */
  schemaVersion: Scalars['String']['output'];
  userCommands: Array<UserCommandOutput>;
  verificationKeyUpdates: Array<VerificationKeyUpdate>;
  zkappCommands: Array<ZkappCommandOutput>;
};

export type QueryActionsArgs = {
  input: ActionFilterOptionsInput;
};

export type QueryBlocksArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  query?: InputMaybe<BlockQueryInput>;
  sortBy?: InputMaybe<BlockSortByInput>;
};

export type QueryEventsArgs = {
  input: EventFilterOptionsInput;
};

export type QueryUserCommandsArgs = {
  input: UserCommandFilterInput;
};

export type QueryVerificationKeyUpdatesArgs = {
  input: VerificationKeyUpdateFilterInput;
};

export type QueryZkappCommandsArgs = {
  input: ZkappCommandFilterOptionsInput;
};

export type TransactionInfo = {
  __typename?: 'TransactionInfo';
  authorizationKind: Scalars['String']['output'];
  hash: Scalars['String']['output'];
  memo: Scalars['String']['output'];
  sequenceNumber: Scalars['Int']['output'];
  status: Scalars['String']['output'];
  zkappAccountUpdateIds: Array<Scalars['Int']['output']>;
};

export type UserCommand = {
  __typename?: 'UserCommand';
  amount: Scalars['String']['output'];
  failureReason?: Maybe<Scalars['String']['output']>;
  fee: Scalars['String']['output'];
  from: Scalars['String']['output'];
  hash: Scalars['String']['output'];
  kind: Scalars['String']['output'];
  memo: Scalars['String']['output'];
  nonce: Scalars['Int']['output'];
  status: Scalars['String']['output'];
  to: Scalars['String']['output'];
};

/**
 * Find the user commands (payments and delegations) of one account.
 *
 * The block range is required and limited by the server's configured maximum.
 * `from` is inclusive and `to` is exclusive. A range that holds more than the
 * server's user command limit for the account is rejected.
 */
export type UserCommandFilterInput = {
  /**
   * Public key of the account. A command is returned when the account is its fee
   * payer, its source or its receiver.
   */
  address: Scalars['String']['input'];
  /** Mina block height to search from, inclusive */
  from: Scalars['Int']['input'];
  status?: InputMaybe<BlockStatusFilter>;
  /** Mina block height to search to, exclusive */
  to: Scalars['Int']['input'];
};

/**
 * A payment or a stake delegation that involves an account, with the block that
 * carries it. A command that sits in several blocks of the result, such as two
 * competing pending blocks, is returned once for each block.
 */
export type UserCommandOutput = {
  __typename?: 'UserCommandOutput';
  /** Amount in nanomina. `0` for a delegation. */
  amount: Scalars['String']['output'];
  blockInfo: BlockInfo;
  failureReason?: Maybe<Scalars['String']['output']>;
  fee: Scalars['String']['output'];
  feePayer: Scalars['String']['output'];
  from: Scalars['String']['output'];
  hash: Scalars['String']['output'];
  /** `payment` or `delegation` */
  kind: Scalars['String']['output'];
  memo: Scalars['String']['output'];
  nonce: Scalars['Int']['output'];
  /** Position of the command in its block */
  sequenceNumber: Scalars['Int']['output'];
  /** `applied` or `failed` */
  status: Scalars['String']['output'];
  to: Scalars['String']['output'];
};

export type VerificationKeyUpdate = {
  __typename?: 'VerificationKeyUpdate';
  accountUpdateId: Scalars['String']['output'];
  address: Scalars['String']['output'];
  blockInfo: BlockInfo;
  tokenId: Scalars['String']['output'];
  transactionInfo: TransactionInfo;
  verificationKeyHash: Scalars['String']['output'];
};

/**
 * Find applied account updates that set a specific verification key.
 *
 * The block range is required and limited by the server's configured maximum.
 * `from` is inclusive and `to` is exclusive.
 */
export type VerificationKeyUpdateFilterInput = {
  from: Scalars['Int']['input'];
  status?: InputMaybe<BlockStatusFilter>;
  to: Scalars['Int']['input'];
  verificationKeyHash: Scalars['String']['input'];
};

export type ZkAppCommand = {
  __typename?: 'ZkAppCommand';
  /**
   * Why a failed command failed: the first failure of its account updates that
   * is not `Cancelled`, since an update rolled back because another one failed
   * only says `Cancelled`. `null` when the command was applied.
   */
  failureReason?: Maybe<Scalars['String']['output']>;
  fee: Scalars['String']['output'];
  feePayer: Scalars['String']['output'];
  hash: Scalars['String']['output'];
  memo: Scalars['String']['output'];
  status: Scalars['String']['output'];
};

export type ZkappAccountPrecondition = {
  __typename?: 'ZkappAccountPrecondition';
  actionState?: Maybe<ZkappFieldArray>;
  isNew?: Maybe<Scalars['Boolean']['output']>;
  provedState?: Maybe<Scalars['Boolean']['output']>;
  state?: Maybe<ZkappFieldArray>;
};

export type ZkappAccountUpdateOutput = {
  __typename?: 'ZkappAccountUpdateOutput';
  accountPrecondition?: Maybe<ZkappAccountPrecondition>;
  actions: Array<ZkappFieldArray>;
  appState?: Maybe<ZkappFieldArray>;
  authorizationKind: Scalars['String']['output'];
  balanceChange: Scalars['String']['output'];
  callDepth: Scalars['Int']['output'];
  events: Array<ZkappFieldArray>;
  id: Scalars['String']['output'];
  incrementNonce: Scalars['Boolean']['output'];
  networkPrecondition?: Maybe<ZkappNetworkPrecondition>;
  publicKey: Scalars['String']['output'];
  tokenId: Scalars['String']['output'];
};

/**
 * Filter successful zkApp commands by block range.
 *
 * Both `from` and `to` are required. The range is bounded by `ZKAPP_COMMAND_RANGE_SIZE`, and the server may reject dense ranges that expand to too many account updates.
 */
export type ZkappCommandFilterOptionsInput = {
  /** Optional account update public key filter. */
  accountPublicKey?: InputMaybe<Scalars['String']['input']>;
  blockStatus?: InputMaybe<BlockStatusFilter>;
  /** Mina block height to filter zkApp commands from, inclusive */
  from: Scalars['Int']['input'];
  /** Mina block height to filter zkApp commands to, exclusive */
  to: Scalars['Int']['input'];
  /** Optional account update token id filter. */
  tokenId?: InputMaybe<Scalars['String']['input']>;
};

export type ZkappCommandOutput = {
  __typename?: 'ZkappCommandOutput';
  accountUpdates: Array<ZkappAccountUpdateOutput>;
  blockInfo: BlockInfo;
  fee: Scalars['String']['output'];
  feePayer: Scalars['String']['output'];
  hash: Scalars['String']['output'];
  memo: Scalars['String']['output'];
  sequenceNumber: Scalars['Int']['output'];
};

/**
 * Raw field array from the archive database.
 *
 * An empty `fields` array means the archive row exists but contains no field values.
 * Nullable entries mean the corresponding nullable archive state slot has no field value.
 */
export type ZkappFieldArray = {
  __typename?: 'ZkappFieldArray';
  fields: Array<Maybe<Scalars['String']['output']>>;
};

export type ZkappGlobalSlotBounds = {
  __typename?: 'ZkappGlobalSlotBounds';
  lowerBound?: Maybe<Scalars['Int']['output']>;
  upperBound?: Maybe<Scalars['Int']['output']>;
};

export type ZkappNetworkPrecondition = {
  __typename?: 'ZkappNetworkPrecondition';
  globalSlotSinceGenesis?: Maybe<ZkappGlobalSlotBounds>;
};

export type ResolverTypeWrapper<T> = Promise<T> | T;

export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<
  TResult,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
  TArgs = Record<PropertyKey, never>,
> =
  | ResolverFn<TResult, TParent, TContext, TArgs>
  | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<
  TResult,
  TKey extends string,
  TParent,
  TContext,
  TArgs,
> {
  subscribe: SubscriptionSubscribeFn<
    { [key in TKey]: TResult },
    TParent,
    TContext,
    TArgs
  >;
  resolve?: SubscriptionResolveFn<
    TResult,
    { [key in TKey]: TResult },
    TContext,
    TArgs
  >;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<
  TResult,
  TKey extends string,
  TParent,
  TContext,
  TArgs,
> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<
  TResult,
  TKey extends string,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
  TArgs = Record<PropertyKey, never>,
> =
  | ((
      ...args: any[]
    ) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<
  TTypes,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<
  T = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
> = (
  obj: T,
  context: TContext,
  info: GraphQLResolveInfo
) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<
  TResult = Record<PropertyKey, never>,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
  TArgs = Record<PropertyKey, never>,
> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  ActionData: ResolverTypeWrapper<ActionData>;
  ActionFilterOptionsInput: ActionFilterOptionsInput;
  ActionOutput: ResolverTypeWrapper<ActionOutput>;
  ActionStates: ResolverTypeWrapper<ActionStates>;
  Block: ResolverTypeWrapper<Block>;
  BlockInfo: ResolverTypeWrapper<BlockInfo>;
  BlockQueryInput: BlockQueryInput;
  BlockSortByInput: BlockSortByInput;
  BlockStatusFilter: BlockStatusFilter;
  BlockTransactions: ResolverTypeWrapper<BlockTransactions>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  DateTime: ResolverTypeWrapper<Scalars['DateTime']['output']>;
  EventData: ResolverTypeWrapper<EventData>;
  EventFilterOptionsInput: EventFilterOptionsInput;
  EventOutput: ResolverTypeWrapper<EventOutput>;
  FeeTransfer: ResolverTypeWrapper<FeeTransfer>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  MaxBlockHeightInfo: ResolverTypeWrapper<MaxBlockHeightInfo>;
  NetworkStateOutput: ResolverTypeWrapper<NetworkStateOutput>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  TransactionInfo: ResolverTypeWrapper<TransactionInfo>;
  UserCommand: ResolverTypeWrapper<UserCommand>;
  UserCommandFilterInput: UserCommandFilterInput;
  UserCommandOutput: ResolverTypeWrapper<UserCommandOutput>;
  VerificationKeyUpdate: ResolverTypeWrapper<VerificationKeyUpdate>;
  VerificationKeyUpdateFilterInput: VerificationKeyUpdateFilterInput;
  ZkAppCommand: ResolverTypeWrapper<ZkAppCommand>;
  ZkappAccountPrecondition: ResolverTypeWrapper<ZkappAccountPrecondition>;
  ZkappAccountUpdateOutput: ResolverTypeWrapper<ZkappAccountUpdateOutput>;
  ZkappCommandFilterOptionsInput: ZkappCommandFilterOptionsInput;
  ZkappCommandOutput: ResolverTypeWrapper<ZkappCommandOutput>;
  ZkappFieldArray: ResolverTypeWrapper<ZkappFieldArray>;
  ZkappGlobalSlotBounds: ResolverTypeWrapper<ZkappGlobalSlotBounds>;
  ZkappNetworkPrecondition: ResolverTypeWrapper<ZkappNetworkPrecondition>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  ActionData: ActionData;
  ActionFilterOptionsInput: ActionFilterOptionsInput;
  ActionOutput: ActionOutput;
  ActionStates: ActionStates;
  Block: Block;
  BlockInfo: BlockInfo;
  BlockQueryInput: BlockQueryInput;
  BlockTransactions: BlockTransactions;
  Boolean: Scalars['Boolean']['output'];
  DateTime: Scalars['DateTime']['output'];
  EventData: EventData;
  EventFilterOptionsInput: EventFilterOptionsInput;
  EventOutput: EventOutput;
  FeeTransfer: FeeTransfer;
  Int: Scalars['Int']['output'];
  MaxBlockHeightInfo: MaxBlockHeightInfo;
  NetworkStateOutput: NetworkStateOutput;
  Query: Record<PropertyKey, never>;
  String: Scalars['String']['output'];
  TransactionInfo: TransactionInfo;
  UserCommand: UserCommand;
  UserCommandFilterInput: UserCommandFilterInput;
  UserCommandOutput: UserCommandOutput;
  VerificationKeyUpdate: VerificationKeyUpdate;
  VerificationKeyUpdateFilterInput: VerificationKeyUpdateFilterInput;
  ZkAppCommand: ZkAppCommand;
  ZkappAccountPrecondition: ZkappAccountPrecondition;
  ZkappAccountUpdateOutput: ZkappAccountUpdateOutput;
  ZkappCommandFilterOptionsInput: ZkappCommandFilterOptionsInput;
  ZkappCommandOutput: ZkappCommandOutput;
  ZkappFieldArray: ZkappFieldArray;
  ZkappGlobalSlotBounds: ZkappGlobalSlotBounds;
  ZkappNetworkPrecondition: ZkappNetworkPrecondition;
};

export type ActionDataResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['ActionData'] = ResolversParentTypes['ActionData'],
> = {
  accountUpdateId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  data?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  transactionInfo?: Resolver<
    Maybe<ResolversTypes['TransactionInfo']>,
    ParentType,
    ContextType
  >;
};

export type ActionOutputResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['ActionOutput'] = ResolversParentTypes['ActionOutput'],
> = {
  actionData?: Resolver<
    Maybe<Array<ResolversTypes['ActionData']>>,
    ParentType,
    ContextType
  >;
  actionState?: Resolver<
    ResolversTypes['ActionStates'],
    ParentType,
    ContextType
  >;
  blockInfo?: Resolver<
    Maybe<ResolversTypes['BlockInfo']>,
    ParentType,
    ContextType
  >;
  transactionInfo?: Resolver<
    Maybe<ResolversTypes['TransactionInfo']>,
    ParentType,
    ContextType
  >;
};

export type ActionStatesResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['ActionStates'] = ResolversParentTypes['ActionStates'],
> = {
  actionStateFive?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >;
  actionStateFour?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >;
  actionStateOne?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >;
  actionStateThree?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >;
  actionStateTwo?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >;
};

export type BlockResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['Block'] = ResolversParentTypes['Block'],
> = {
  blockHeight?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  creator?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  dateTime?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  parentHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  stateHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  transactions?: Resolver<
    ResolversTypes['BlockTransactions'],
    ParentType,
    ContextType
  >;
};

export type BlockInfoResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['BlockInfo'] = ResolversParentTypes['BlockInfo'],
> = {
  chainStatus?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  distanceFromMaxBlockHeight?: Resolver<
    ResolversTypes['Int'],
    ParentType,
    ContextType
  >;
  globalSlotSinceGenesis?: Resolver<
    ResolversTypes['Int'],
    ParentType,
    ContextType
  >;
  globalSlotSinceHardfork?: Resolver<
    ResolversTypes['Int'],
    ParentType,
    ContextType
  >;
  height?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  ledgerHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  parentHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  stateHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  timestamp?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type BlockStatusFilterResolvers = EnumResolverSignature<
  { ALL?: any; CANONICAL?: any; PENDING?: any },
  ResolversTypes['BlockStatusFilter']
>;

export type BlockTransactionsResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['BlockTransactions'] = ResolversParentTypes['BlockTransactions'],
> = {
  coinbase?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  feeTransfer?: Resolver<
    Array<ResolversTypes['FeeTransfer']>,
    ParentType,
    ContextType
  >;
  userCommands?: Resolver<
    Array<ResolversTypes['UserCommand']>,
    ParentType,
    ContextType
  >;
  zkappCommands?: Resolver<
    Array<ResolversTypes['ZkAppCommand']>,
    ParentType,
    ContextType
  >;
};

export interface DateTimeScalarConfig
  extends GraphQLScalarTypeConfig<ResolversTypes['DateTime'], any> {
  name: 'DateTime';
}

export type EventDataResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['EventData'] = ResolversParentTypes['EventData'],
> = {
  accountUpdateId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  data?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  transactionInfo?: Resolver<
    Maybe<ResolversTypes['TransactionInfo']>,
    ParentType,
    ContextType
  >;
};

export type EventOutputResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['EventOutput'] = ResolversParentTypes['EventOutput'],
> = {
  blockInfo?: Resolver<
    Maybe<ResolversTypes['BlockInfo']>,
    ParentType,
    ContextType
  >;
  eventData?: Resolver<
    Maybe<Array<ResolversTypes['EventData']>>,
    ParentType,
    ContextType
  >;
};

export type FeeTransferResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['FeeTransfer'] = ResolversParentTypes['FeeTransfer'],
> = {
  fee?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  recipient?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type MaxBlockHeightInfoResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['MaxBlockHeightInfo'] = ResolversParentTypes['MaxBlockHeightInfo'],
> = {
  canonicalMaxBlockHeight?: Resolver<
    ResolversTypes['Int'],
    ParentType,
    ContextType
  >;
  pendingMaxBlockHeight?: Resolver<
    ResolversTypes['Int'],
    ParentType,
    ContextType
  >;
};

export type NetworkStateOutputResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['NetworkStateOutput'] = ResolversParentTypes['NetworkStateOutput'],
> = {
  maxBlockHeight?: Resolver<
    Maybe<ResolversTypes['MaxBlockHeightInfo']>,
    ParentType,
    ContextType
  >;
};

export type QueryResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['Query'] = ResolversParentTypes['Query'],
> = {
  actions?: Resolver<
    Array<ResolversTypes['ActionOutput']>,
    ParentType,
    ContextType,
    RequireFields<QueryActionsArgs, 'input'>
  >;
  blocks?: Resolver<
    Array<ResolversTypes['Block']>,
    ParentType,
    ContextType,
    Partial<QueryBlocksArgs>
  >;
  events?: Resolver<
    Array<ResolversTypes['EventOutput']>,
    ParentType,
    ContextType,
    RequireFields<QueryEventsArgs, 'input'>
  >;
  networkState?: Resolver<
    ResolversTypes['NetworkStateOutput'],
    ParentType,
    ContextType
  >;
  schemaVersion?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  userCommands?: Resolver<
    Array<ResolversTypes['UserCommandOutput']>,
    ParentType,
    ContextType,
    RequireFields<QueryUserCommandsArgs, 'input'>
  >;
  verificationKeyUpdates?: Resolver<
    Array<ResolversTypes['VerificationKeyUpdate']>,
    ParentType,
    ContextType,
    RequireFields<QueryVerificationKeyUpdatesArgs, 'input'>
  >;
  zkappCommands?: Resolver<
    Array<ResolversTypes['ZkappCommandOutput']>,
    ParentType,
    ContextType,
    RequireFields<QueryZkappCommandsArgs, 'input'>
  >;
};

export type TransactionInfoResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['TransactionInfo'] = ResolversParentTypes['TransactionInfo'],
> = {
  authorizationKind?: Resolver<
    ResolversTypes['String'],
    ParentType,
    ContextType
  >;
  hash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  memo?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  sequenceNumber?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  zkappAccountUpdateIds?: Resolver<
    Array<ResolversTypes['Int']>,
    ParentType,
    ContextType
  >;
};

export type UserCommandResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['UserCommand'] = ResolversParentTypes['UserCommand'],
> = {
  amount?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  failureReason?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >;
  fee?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  from?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  hash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  kind?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  memo?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  nonce?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  to?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type UserCommandOutputResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['UserCommandOutput'] = ResolversParentTypes['UserCommandOutput'],
> = {
  amount?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  blockInfo?: Resolver<ResolversTypes['BlockInfo'], ParentType, ContextType>;
  failureReason?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >;
  fee?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  feePayer?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  from?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  hash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  kind?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  memo?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  nonce?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  sequenceNumber?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  to?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type VerificationKeyUpdateResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['VerificationKeyUpdate'] = ResolversParentTypes['VerificationKeyUpdate'],
> = {
  accountUpdateId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  address?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  blockInfo?: Resolver<ResolversTypes['BlockInfo'], ParentType, ContextType>;
  tokenId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  transactionInfo?: Resolver<
    ResolversTypes['TransactionInfo'],
    ParentType,
    ContextType
  >;
  verificationKeyHash?: Resolver<
    ResolversTypes['String'],
    ParentType,
    ContextType
  >;
};

export type ZkAppCommandResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['ZkAppCommand'] = ResolversParentTypes['ZkAppCommand'],
> = {
  failureReason?: Resolver<
    Maybe<ResolversTypes['String']>,
    ParentType,
    ContextType
  >;
  fee?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  feePayer?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  hash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  memo?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ZkappAccountPreconditionResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['ZkappAccountPrecondition'] = ResolversParentTypes['ZkappAccountPrecondition'],
> = {
  actionState?: Resolver<
    Maybe<ResolversTypes['ZkappFieldArray']>,
    ParentType,
    ContextType
  >;
  isNew?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  provedState?: Resolver<
    Maybe<ResolversTypes['Boolean']>,
    ParentType,
    ContextType
  >;
  state?: Resolver<
    Maybe<ResolversTypes['ZkappFieldArray']>,
    ParentType,
    ContextType
  >;
};

export type ZkappAccountUpdateOutputResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['ZkappAccountUpdateOutput'] = ResolversParentTypes['ZkappAccountUpdateOutput'],
> = {
  accountPrecondition?: Resolver<
    Maybe<ResolversTypes['ZkappAccountPrecondition']>,
    ParentType,
    ContextType
  >;
  actions?: Resolver<
    Array<ResolversTypes['ZkappFieldArray']>,
    ParentType,
    ContextType
  >;
  appState?: Resolver<
    Maybe<ResolversTypes['ZkappFieldArray']>,
    ParentType,
    ContextType
  >;
  authorizationKind?: Resolver<
    ResolversTypes['String'],
    ParentType,
    ContextType
  >;
  balanceChange?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  callDepth?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  events?: Resolver<
    Array<ResolversTypes['ZkappFieldArray']>,
    ParentType,
    ContextType
  >;
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  incrementNonce?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  networkPrecondition?: Resolver<
    Maybe<ResolversTypes['ZkappNetworkPrecondition']>,
    ParentType,
    ContextType
  >;
  publicKey?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  tokenId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ZkappCommandOutputResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['ZkappCommandOutput'] = ResolversParentTypes['ZkappCommandOutput'],
> = {
  accountUpdates?: Resolver<
    Array<ResolversTypes['ZkappAccountUpdateOutput']>,
    ParentType,
    ContextType
  >;
  blockInfo?: Resolver<ResolversTypes['BlockInfo'], ParentType, ContextType>;
  fee?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  feePayer?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  hash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  memo?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  sequenceNumber?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type ZkappFieldArrayResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['ZkappFieldArray'] = ResolversParentTypes['ZkappFieldArray'],
> = {
  fields?: Resolver<
    Array<Maybe<ResolversTypes['String']>>,
    ParentType,
    ContextType
  >;
};

export type ZkappGlobalSlotBoundsResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['ZkappGlobalSlotBounds'] = ResolversParentTypes['ZkappGlobalSlotBounds'],
> = {
  lowerBound?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  upperBound?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type ZkappNetworkPreconditionResolvers<
  ContextType = GraphQLContext,
  ParentType extends
    ResolversParentTypes['ZkappNetworkPrecondition'] = ResolversParentTypes['ZkappNetworkPrecondition'],
> = {
  globalSlotSinceGenesis?: Resolver<
    Maybe<ResolversTypes['ZkappGlobalSlotBounds']>,
    ParentType,
    ContextType
  >;
};

export type Resolvers<ContextType = GraphQLContext> = {
  ActionData?: ActionDataResolvers<ContextType>;
  ActionOutput?: ActionOutputResolvers<ContextType>;
  ActionStates?: ActionStatesResolvers<ContextType>;
  Block?: BlockResolvers<ContextType>;
  BlockInfo?: BlockInfoResolvers<ContextType>;
  BlockStatusFilter?: BlockStatusFilterResolvers;
  BlockTransactions?: BlockTransactionsResolvers<ContextType>;
  DateTime?: GraphQLScalarType;
  EventData?: EventDataResolvers<ContextType>;
  EventOutput?: EventOutputResolvers<ContextType>;
  FeeTransfer?: FeeTransferResolvers<ContextType>;
  MaxBlockHeightInfo?: MaxBlockHeightInfoResolvers<ContextType>;
  NetworkStateOutput?: NetworkStateOutputResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  TransactionInfo?: TransactionInfoResolvers<ContextType>;
  UserCommand?: UserCommandResolvers<ContextType>;
  UserCommandOutput?: UserCommandOutputResolvers<ContextType>;
  VerificationKeyUpdate?: VerificationKeyUpdateResolvers<ContextType>;
  ZkAppCommand?: ZkAppCommandResolvers<ContextType>;
  ZkappAccountPrecondition?: ZkappAccountPreconditionResolvers<ContextType>;
  ZkappAccountUpdateOutput?: ZkappAccountUpdateOutputResolvers<ContextType>;
  ZkappCommandOutput?: ZkappCommandOutputResolvers<ContextType>;
  ZkappFieldArray?: ZkappFieldArrayResolvers<ContextType>;
  ZkappGlobalSlotBounds?: ZkappGlobalSlotBoundsResolvers<ContextType>;
  ZkappNetworkPrecondition?: ZkappNetworkPreconditionResolvers<ContextType>;
};
