<?php

namespace App\Models\GeneralMaster\AR;

use App\Models\User;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ARPayment extends Model
{
    use HasUuids;

    protected $table = 'gm_ar_payment_h';

    protected $fillable = ['ar_type', 'pay_id', 'description', 'pay_default', 'pref_hc', 'from_collection', 'created_by', 'updated_by'];

    protected $with = ['details', 'updater:id,name'];

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function details(): HasMany
    {
        return $this->hasMany(ARPaymentDetail::class, 'pay_id', 'pay_id')->orderBy('seq');
    }
}
