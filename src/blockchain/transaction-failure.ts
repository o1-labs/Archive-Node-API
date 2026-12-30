export { TransactionFailure, parseTransactionFailure };

/**
 * Why a transaction failed: the cases of the node's
 * `Transaction_status.Failure`, with the names the archive stores. The
 * app-state precondition is stored with the index of its field, as
 * `Account_app_state_<i>_precondition_unsatisfied`.
 */
enum TransactionFailure {
  Predicate = 'Predicate',
  SourceNotPresent = 'Source_not_present',
  ReceiverNotPresent = 'Receiver_not_present',
  AmountInsufficientToCreateAccount = 'Amount_insufficient_to_create_account',
  CannotPayCreationFeeInToken = 'Cannot_pay_creation_fee_in_token',
  SourceInsufficientBalance = 'Source_insufficient_balance',
  SourceMinimumBalanceViolation = 'Source_minimum_balance_violation',
  ReceiverAlreadyExists = 'Receiver_already_exists',
  TokenOwnerNotCaller = 'Token_owner_not_caller',
  Overflow = 'Overflow',
  GlobalExcessOverflow = 'Global_excess_overflow',
  LocalExcessOverflow = 'Local_excess_overflow',
  LocalSupplyIncreaseOverflow = 'Local_supply_increase_overflow',
  GlobalSupplyIncreaseOverflow = 'Global_supply_increase_overflow',
  SignedCommandOnZkappAccount = 'Signed_command_on_zkapp_account',
  ZkappAccountNotPresent = 'Zkapp_account_not_present',
  UpdateNotPermittedBalance = 'Update_not_permitted_balance',
  UpdateNotPermittedAccess = 'Update_not_permitted_access',
  UpdateNotPermittedTiming = 'Update_not_permitted_timing',
  UpdateNotPermittedDelegate = 'Update_not_permitted_delegate',
  UpdateNotPermittedAppState = 'Update_not_permitted_app_state',
  UpdateNotPermittedVerificationKey = 'Update_not_permitted_verification_key',
  UpdateNotPermittedActionState = 'Update_not_permitted_action_state',
  UpdateNotPermittedZkappUri = 'Update_not_permitted_zkapp_uri',
  UpdateNotPermittedTokenSymbol = 'Update_not_permitted_token_symbol',
  UpdateNotPermittedPermissions = 'Update_not_permitted_permissions',
  UpdateNotPermittedNonce = 'Update_not_permitted_nonce',
  UpdateNotPermittedVotingFor = 'Update_not_permitted_voting_for',
  ZkappCommandReplayCheckFailed = 'Zkapp_command_replay_check_failed',
  FeePayerNonceMustIncrease = 'Fee_payer_nonce_must_increase',
  FeePayerMustBeSigned = 'Fee_payer_must_be_signed',
  AccountBalancePreconditionUnsatisfied = 'Account_balance_precondition_unsatisfied',
  AccountNoncePreconditionUnsatisfied = 'Account_nonce_precondition_unsatisfied',
  AccountReceiptChainHashPreconditionUnsatisfied = 'Account_receipt_chain_hash_precondition_unsatisfied',
  AccountDelegatePreconditionUnsatisfied = 'Account_delegate_precondition_unsatisfied',
  AccountActionStatePreconditionUnsatisfied = 'Account_action_state_precondition_unsatisfied',
  AccountAppStatePreconditionUnsatisfied = 'Account_app_state_precondition_unsatisfied',
  AccountProvedStatePreconditionUnsatisfied = 'Account_proved_state_precondition_unsatisfied',
  AccountIsNewPreconditionUnsatisfied = 'Account_is_new_precondition_unsatisfied',
  ProtocolStatePreconditionUnsatisfied = 'Protocol_state_precondition_unsatisfied',
  UnexpectedVerificationKeyHash = 'Unexpected_verification_key_hash',
  ValidWhilePreconditionUnsatisfied = 'Valid_while_precondition_unsatisfied',
  IncorrectNonce = 'Incorrect_nonce',
  InvalidFeeExcess = 'Invalid_fee_excess',
  Cancelled = 'Cancelled',
}

const APP_STATE_FAILURE = /^Account_app_state_\d+_precondition_unsatisfied$/;

const FAILURES: ReadonlyMap<string, TransactionFailure> = new Map(
  Object.values(TransactionFailure).map((failure) => [failure, failure])
);

/**
 * The case of a failure as the archive stores it, or `undefined` for a name
 * the node does not have.
 */
function parseTransactionFailure(
  failure: string
): TransactionFailure | undefined {
  if (APP_STATE_FAILURE.test(failure)) {
    return TransactionFailure.AccountAppStatePreconditionUnsatisfied;
  }
  return FAILURES.get(failure);
}
