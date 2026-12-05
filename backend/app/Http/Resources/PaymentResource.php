<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Payment */
class PaymentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'enrollment_id' => $this->enrollment_id,
            'amount' => (float) $this->amount,
            'coupon_code' => $this->coupon_code,
            'status' => $this->status,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
